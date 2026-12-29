import { RequestHandler } from "express"

import { forbidden, unauthorized } from "../exceptions/HttpException"
import { Role, UserDocument } from "../interfaces/user.interface"
import User from "../models/user.model"
import { asyncHandler } from "../utils/http"
import { verifyAccessToken } from "../utils/tokens"

const SESSION_FIELDS = "email firstName lastName role isPaid isDeleted"

/** Loads the current user, so that a changed role or a deleted account takes effect immediately. */
const authenticate = asyncHandler(async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ")
  const payload = scheme === "Bearer" && token ? verifyAccessToken(token) : null
  if (!payload) throw unauthorized("Invalid Token!")

  const user = await User.findById(payload.id).select(SESSION_FIELDS)
  if (!user || user.isDeleted) throw unauthorized("Invalid Token!")

  req.user = user
  next()
})

const requireRole = (role: Role): RequestHandler => (req, _res, next) => {
  next(req.user?.role === role ? undefined : forbidden("You do not have access to this resource"))
}

const hasContentAccess: RequestHandler = (req, _res, next) => {
  const allowed = req.user?.role === "admin" || (req.user?.role === "patient" && req.user.isPaid === true)
  next(allowed ? undefined : forbidden("An active plan is required"))
}

const isSelfOrAdmin: RequestHandler = (req, _res, next) => {
  const allowed = req.user?.role === "admin" || req.user?.id === req.params.id
  next(allowed ? undefined : forbidden("You do not have access to this resource"))
}

export const requireAdmin = [authenticate, requireRole("admin")]
export const requirePatient = [authenticate, requireRole("patient")]
/** Program content is for admins and paying patients. */
export const requireContentAccess = [authenticate, hasContentAccess]
export const requirePaidPatient = [...requirePatient, hasContentAccess]
export const requireSelfOrAdmin = [authenticate, isSelfOrAdmin]

/** The authenticated user. Only call this behind one of the guards above. */
export const currentUser = (req: { user?: UserDocument }): UserDocument & { id: string } => {
  if (!req.user?.id) throw unauthorized()
  return req.user as UserDocument & { id: string }
}
