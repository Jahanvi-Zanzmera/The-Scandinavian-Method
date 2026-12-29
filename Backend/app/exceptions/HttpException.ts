import { StatusCodes } from "http-status-codes"

/** An error whose message is safe to show to API clients. */
class HttpException extends Error {
  constructor(public readonly status: number, message: string) {
    super(message)
    this.name = "HttpException"
  }
}

export const badRequest = (message: string) => new HttpException(StatusCodes.BAD_REQUEST, message)
export const unauthorized = (message = "Unauthorized") => new HttpException(StatusCodes.UNAUTHORIZED, message)
export const forbidden = (message = "Forbidden") => new HttpException(StatusCodes.FORBIDDEN, message)
export const notFound = (message = "No record found") => new HttpException(StatusCodes.NOT_FOUND, message)

/** Returns the value, or throws a 404 when a lookup had no result. */
export const orNotFound = <T>(value: T, message?: string): NonNullable<T> => {
  if (value === null || value === undefined) throw notFound(message)
  return value as NonNullable<T>
}

export default HttpException
