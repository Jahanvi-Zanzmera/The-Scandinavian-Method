import { escapeRegExp } from "lodash"
import mongoose from "mongoose"
import validator from "validator"

import { badRequest } from "../exceptions/HttpException"

type Input = Record<string, unknown>

/**
 * Reads a string from untrusted input. Objects and arrays are rejected, which
 * keeps query operators such as `{ "$ne": null }` out of database filters.
 */
export const optionalString = (input: Input, field: string): string | undefined => {
  const value = input?.[field]
  if (value === undefined || value === null || value === "") return undefined
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  throw badRequest(`${field} is invalid`)
}

export const requireString = (input: Input, field: string): string => {
  const value = optionalString(input, field)
  if (value === undefined) throw badRequest(`${field} is required`)
  return value
}

export const optionalNumber = (input: Input, field: string): number | undefined => {
  const value = optionalString(input, field)
  if (value === undefined) return undefined
  const number = Number(value)
  if (!Number.isFinite(number)) throw badRequest(`${field} has to be a numeric value`)
  return number
}

export const requireObjectId = (value: unknown, field = "id"): string => {
  if (typeof value !== "string" || !mongoose.isValidObjectId(value)) throw badRequest(`${field} is invalid`)
  return value
}

export const requireEmail = (input: Input): string => {
  const email = requireString(input, "email")
  if (!validator.isEmail(email)) throw badRequest("Email is invalid.")
  return email
}

export const requireNewPassword = (input: Input): string => {
  const password = requireString(input, "password")
  if (password.length < 8 || !/\d/.test(password)) {
    throw badRequest("Password must be at least 8 characters long and must contain a combination of letters and numbers.")
  }
  return password
}

/** Parses a JSON array sent as a multipart form field. Returns undefined when absent or `null`. */
export const optionalJsonArray = (input: Input, field: string): unknown[] | undefined => {
  const raw = input?.[field]
  let value = raw
  if (typeof raw === "string") {
    if (!raw) return undefined
    try {
      value = JSON.parse(raw)
    } catch {
      throw badRequest(`${field} is not valid JSON`)
    }
  }
  if (value === undefined || value === null) return undefined
  if (!Array.isArray(value)) throw badRequest(`'${field}' has to be an array`)
  return value
}

/** Returns only the listed fields that have a value, so clients cannot set anything else. */
export const pickStrings = <K extends string>(input: Input, fields: readonly K[]): Partial<Record<K, string>> => {
  const picked: Partial<Record<K, string>> = {}
  for (const field of fields) {
    const value = optionalString(input, field)
    if (value !== undefined) picked[field] = value
  }
  return picked
}

/** Builds a case-insensitive "contains" expression from user text. */
export const containsText = (text: string) => new RegExp(escapeRegExp(text), "i")
