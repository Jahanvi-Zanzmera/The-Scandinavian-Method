import UserService from "../services/user.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { optionalNumber, pickStrings, requireObjectId } from "../utils/validation"

const getUser = asyncHandler(async (req, res) => {
  sendSuccess(res, await UserService.getProfile(requireObjectId(req.params.id)), "Successfully retreived.")
})

const updateUser = asyncHandler(async (req, res) => {
  const age = optionalNumber(req.body, "age")
  const user = await UserService.updateProfile(requireObjectId(req.params.id), {
    ...pickStrings(req.body, ["firstName", "lastName"]),
    ...(age ? { age } : {})
  })
  sendSuccess(res, user, "Successfully updated user.")
})

export default { getUser, updateUser }
