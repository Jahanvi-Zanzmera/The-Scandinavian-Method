import { deriveProfileValues } from "../domain/assessment"
import HttpException, { badRequest, orNotFound } from "../exceptions/HttpException"
import { User as UserFields, UserDocument } from "../interfaces/user.interface"
import User from "../models/user.model"

export type ProfileInput = Partial<Pick<UserFields, "firstName" | "lastName" | "age">>
export type AdminInput = Partial<Pick<UserFields, "email" | "password" | "firstName" | "lastName" | "isVerified">>

const NOT_FOUND = "User details not found"
const ADMIN = { role: "admin" }

const findById = async (id: string): Promise<UserDocument> => orNotFound(await User.findById(id), NOT_FOUND)

/** Returns the user after storing profile values that follow from new answers. */
const getProfile = async (id: string): Promise<UserDocument> => {
  const user = await findById(id)
  if (user.role === "admin") return user

  const updates = await deriveProfileValues(user.toObject())
  if (Object.keys(updates).length === 0) return user
  return orNotFound(await User.findByIdAndUpdate(id, { $set: updates }, { new: true }), NOT_FOUND)
}

const updateProfile = async (id: string, input: ProfileInput): Promise<UserDocument> =>
  orNotFound(await User.findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true }), NOT_FOUND)

const assertEmailIsFree = async (email: string) => {
  if (await User.exists({ email })) throw badRequest(`The email address ${email} already exists.`)
}

const createAdmin = async (input: AdminInput & { email: string, password: string }) => {
  await assertEmailIsFree(input.email)
  return await User.create({ ...input, role: "admin" })
}

const getAdmin = async (id: string) => orNotFound(await User.findOne({ _id: id, ...ADMIN }))

/** Saves through the document, so that a new password is hashed. */
const updateAdmin = async (id: string, input: AdminInput) => {
  const admin = await getAdmin(id)
  Object.assign(admin, input)
  return await admin.save()
}

const deleteAdmin = async (id: string, currentAdminId: string) => {
  if (id === currentAdminId) throw new HttpException(409, "You cannot delete your own account")
  return orNotFound(await User.findOneAndDelete({ _id: id, ...ADMIN }))
}

export default { findById, getProfile, updateProfile, assertEmailIsFree, createAdmin, getAdmin, updateAdmin, deleteAdmin }
