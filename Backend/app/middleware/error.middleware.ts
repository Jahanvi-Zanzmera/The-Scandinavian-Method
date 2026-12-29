import { ErrorRequestHandler, RequestHandler } from "express"
import { StatusCodes } from "http-status-codes"
import mongoose from "mongoose"

import logging from "../configurations/logging"
import HttpException, { notFound } from "../exceptions/HttpException"

const NAMESPACE = "Error handler"
const DUPLICATE_KEY = 11000

interface KnownError {
  status: number
  message: string
}

const describe = (error: unknown): KnownError | null => {
  if (error instanceof HttpException) return error
  if (error instanceof mongoose.Error.CastError) return { status: StatusCodes.BAD_REQUEST, message: `${error.path} is invalid` }
  if (error instanceof mongoose.Error.ValidationError) return { status: StatusCodes.BAD_REQUEST, message: error.message }
  const { code, type, expose, status, message } = (error ?? {}) as Partial<KnownError> & { code?: unknown, type?: string, expose?: boolean }
  if (code === DUPLICATE_KEY) return { status: StatusCodes.CONFLICT, message: "This record already exists" }
  if (type === "StripeCardError") return { status: StatusCodes.PAYMENT_REQUIRED, message: message ?? "The card was declined" }
  // Errors raised by Express body parsing, such as malformed JSON or a body that is too large
  if (expose === true && status && status < 500) return { status, message: message ?? "Invalid request" }
  return null
}

export const routeNotFound: RequestHandler = (_req, _res, next) => { next(notFound("Route not found")) }

/** Turns every error into the same envelope. Unexpected errors are logged and never described to the client. */
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) { next(error); return }

  const known = describe(error)
  if (!known) logging.error(NAMESPACE, `${req.method} ${req.baseUrl}${req.path}: ${error?.stack ?? String(error)}`)

  res.status(known?.status ?? StatusCodes.INTERNAL_SERVER_ERROR).json({
    status: false,
    message: known?.message ?? "Something went wrong. Please try again later."
  })
}
