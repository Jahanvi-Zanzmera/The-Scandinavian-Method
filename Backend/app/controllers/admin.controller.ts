import { currentUser } from "../middleware/auth.middleware"
import UserService, { AdminInput } from "../services/user.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { optionalString, pickStrings, requireEmail, requireNewPassword, requireObjectId } from "../utils/validation"

/** The role can never be set by the client. */
const readAdminInput = (body: Record<string, unknown>): AdminInput => ({
  ...pickStrings(body, ["firstName", "lastName"]),
  ...(optionalString(body, "email") ? { email: requireEmail(body) } : {}),
  ...(optionalString(body, "password") ? { password: requireNewPassword(body) } : {}),
  ...(typeof body.isVerified === "boolean" ? { isVerified: body.isVerified } : {})
})

const getAdmin = asyncHandler(async (req, res) => {
  sendSuccess(res, await UserService.getAdmin(requireObjectId(req.params.id)), "Admin Record Fetched")
})

const createAdmin = asyncHandler(async (req, res) => {
  const input = { ...readAdminInput(req.body), email: requireEmail(req.body), password: requireNewPassword(req.body) }
  sendSuccess(res, await UserService.createAdmin(input), "Admin Record Created")
})

const updateAdmin = asyncHandler(async (req, res) => {
  const admin = await UserService.updateAdmin(requireObjectId(req.params.id), readAdminInput(req.body))
  sendSuccess(res, admin, "Admin Record Updated")
})

const deleteAdmin = asyncHandler(async (req, res) => {
  sendSuccess(res, await UserService.deleteAdmin(requireObjectId(req.params.id), currentUser(req).id), "Admin Record Deleted")
})

export default { getAdmin, createAdmin, updateAdmin, deleteAdmin }
