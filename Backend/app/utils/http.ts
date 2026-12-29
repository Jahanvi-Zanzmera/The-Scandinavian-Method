import { NextFunction, Request, RequestHandler, Response } from "express"
import { StatusCodes } from "http-status-codes"

/** Forwards rejected promises to the central error handler. */
export const asyncHandler = (handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    handler(req, res, next).catch(next)
  }

/** The success envelope shared by every endpoint. */
export const sendSuccess = (res: Response, data?: unknown, message?: string, extra: Record<string, unknown> = {}) =>
  res.status(StatusCodes.OK).json({ status: true, data, message, ...extra })
