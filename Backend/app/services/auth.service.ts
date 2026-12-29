import { badRequest, orNotFound, unauthorized } from "../exceptions/HttpException"
import { UserDocument } from "../interfaces/user.interface"
import Token from "../models/token.model"
import User from "../models/user.model"
import { createOneTimeToken, hashToken, signAccessToken } from "../utils/tokens"

import emailService from "./email.service"
import userService from "./user.service"

const MINUTE_MS = 60 * 1000
const RESET_VALIDITY_MS = 60 * MINUTE_MS
const ADMIN_LINK_VALIDITY_MS = 15 * MINUTE_MS
const INVALID_CREDENTIALS = "Invalid email or password"

export interface Registration {
  email: string
  password: string
  firstName: string
  lastName: string
  age: number
}

const verifyCredentials = async (email: string, password: string): Promise<UserDocument> => {
  const user = await User.findOne({ email })
  if (!user || user.isDeleted || !(await user.comparePassword(password))) throw badRequest(INVALID_CREDENTIALS)
  return user
}

const register = async (input: Registration) => {
  await userService.assertEmailIsFree(input.email)
  const user = await User.create({ ...input, role: "patient" })

  const { token, hash } = createOneTimeToken()
  await Token.create({ userId: user._id, token: hash })
  await emailService.sendEmailVerification(user.email, user.firstName, token)
}

const verifyEmail = async (token: string) => {
  const stored = orNotFound(await Token.findOneAndDelete({ token: hashToken(token) }), "Unable to find a valid token")
  await User.findByIdAndUpdate(stored.userId, { $set: { isVerified: true } })
}

const login = async (email: string, password: string) => {
  const user = await verifyCredentials(email, password)
  if (!user.isVerified) throw badRequest("Your account has not been verified")
  return { token: signAccessToken(user), user }
}

const issueAdminLink = async (admin: UserDocument) => {
  const { token, hash } = createOneTimeToken()
  admin.loginSecure = hash
  admin.loginSecureExpires = new Date(Date.now() + ADMIN_LINK_VALIDITY_MS)
  await admin.save()
  await emailService.sendAdminLoginLink(admin.email, token)
}

const startAdminLogin = async (email: string, password: string) => {
  const user = await verifyCredentials(email, password)
  if (user.role !== "admin") throw badRequest(INVALID_CREDENTIALS)
  await issueAdminLink(user)
}

/** Sends a new link only when a password login was started and not completed. The caller gets the same answer either way. */
const resendAdminLogin = async (email: string) => {
  const admin = await User.findOne({ email, role: "admin", loginSecure: { $exists: true } })
  if (admin) await issueAdminLink(admin)
}

/** Links are single use: the token is removed in the same operation that matches it. */
const completeAdminLogin = async (email: string, token: string) => {
  const admin = await User.findOneAndUpdate(
    { email, role: "admin", loginSecure: hashToken(token), loginSecureExpires: { $gt: new Date() } },
    { $unset: { loginSecure: 1, loginSecureExpires: 1 } },
    { new: true }
  )
  if (!admin) throw badRequest("Authentication Failed")
  return { user: admin, accessToken: signAccessToken(admin) }
}

/** Does nothing for unknown addresses, so that accounts cannot be discovered. */
const requestPasswordReset = async (email: string) => {
  const user = await User.findOne({ email })
  if (!user) return

  const { token, hash } = createOneTimeToken()
  user.resetPasswordToken = hash
  user.resetPasswordExpires = new Date(Date.now() + RESET_VALIDITY_MS)
  await user.save()
  await emailService.sendPasswordReset(user.email, user.firstName, token)
}

const resetPassword = async (token: string, password: string) => {
  const user = await User.findOne({ resetPasswordToken: hashToken(token), resetPasswordExpires: { $gt: new Date() } })
  if (!user) throw unauthorized("Password reset token is invalid or has expired. Please try again")

  user.password = password
  user.resetPasswordToken = undefined
  user.resetPasswordExpires = undefined
  user.isVerified = true
  await user.save()
  await emailService.sendPasswordChanged(user.email, user.firstName)
}

export default {
  register,
  verifyEmail,
  login,
  startAdminLogin,
  resendAdminLogin,
  completeAdminLogin,
  requestPasswordReset,
  resetPassword
}
