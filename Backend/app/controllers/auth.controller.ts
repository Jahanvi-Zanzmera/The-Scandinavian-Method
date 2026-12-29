import { RequestHandler } from "express"

import config from "../configurations/config"
import { currentUser } from "../middleware/auth.middleware"
import authService from "../services/auth.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { signAccessToken } from "../utils/tokens"
import { optionalNumber, requireEmail, requireNewPassword, requireString } from "../utils/validation"

const register = asyncHandler(async (req, res) => {
  const firstName = requireString(req.body, "firstName")
  requireString(req.body, "age")
  await authService.register({
    email: requireEmail(req.body),
    password: requireNewPassword(req.body),
    firstName,
    lastName: requireString(req.body, "lastName"),
    age: optionalNumber(req.body, "age") as number
  })
  sendSuccess(res, { message: `A verification email has been sent to ${firstName} ` }, "Patient Record Created")
})

/** Opened from an email, so the user always ends up on the login page. */
const verifyEmail: RequestHandler = (req, res) => {
  const redirect = () => { res.redirect(`${config.clients.app}/login`) }
  authService.verifyEmail(req.params.token).then(redirect, redirect)
}

const login = asyncHandler(async (req, res) => {
  const { token, user } = await authService.login(requireString(req.body, "email"), requireString(req.body, "password"))
  res.header("auth-token", token)
  sendSuccess(res, { token, user })
})

const facebookLogin = asyncHandler(async (req, res) => {
  const user = currentUser(req)
  const token = signAccessToken(user)
  res.header("auth-token", token)
  sendSuccess(res, { token, user })
})

const googleLogin: RequestHandler = (_req, res) => { res.redirect(`${config.clients.app}/`) }

const startAdminLogin = asyncHandler(async (req, res) => {
  await authService.startAdminLogin(requireString(req.body, "email"), requireString(req.body, "password"))
  sendSuccess(res, undefined, "Login Success, Check Mail for Authentication Link")
})

const resendAdminLogin = asyncHandler(async (req, res) => {
  await authService.resendAdminLogin(requireString(req.body, "email"))
  sendSuccess(res, undefined, "Email sent successfully.")
})

const completeAdminLogin = asyncHandler(async (req, res) => {
  const { user, accessToken } = await authService.completeAdminLogin(req.params.email, req.params.loginSecure)
  sendSuccess(res, { ...user.toJSON(), accessToken }, "Logged-in successful")
})

const forgotPassword = asyncHandler(async (req, res) => {
  await authService.requestPasswordReset(requireString(req.body, "email"))
  sendSuccess(res, undefined, "If this email belongs to an account, a reset link has been sent.")
})

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.params.token, requireNewPassword(req.body))
  sendSuccess(res, undefined, "Your password has been updated")
})

export default {
  register,
  verifyEmail,
  login,
  facebookLogin,
  googleLogin,
  startAdminLogin,
  resendAdminLogin,
  completeAdminLogin,
  forgotPassword,
  resetPassword
}
