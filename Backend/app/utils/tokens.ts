import crypto from "crypto"

import jwt from "jsonwebtoken"

import config from "../configurations/config"
import { Role } from "../interfaces/user.interface"

const ALGORITHM = "HS256"

export interface TokenPayload {
  id: string
  role?: Role
}

export const signAccessToken = (user: { id?: string, email: string, role?: Role }) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role }, config.jwt.secret, {
    algorithm: ALGORITHM,
    expiresIn: user.role === "admin" ? config.jwt.adminExpiresIn : config.jwt.patientExpiresIn
  } as jwt.SignOptions)

/** Returns the payload, or null when the token is missing, invalid or expired. */
export const verifyAccessToken = (token: string): TokenPayload | null => {
  try {
    const payload = jwt.verify(token, config.jwt.secret, { algorithms: [ALGORITHM] })
    return typeof payload === "object" && typeof payload.id === "string" ? (payload as TokenPayload) : null
  } catch {
    return null
  }
}

/** One-time tokens are sent by email in clear and stored only as a hash. */
export const createOneTimeToken = () => {
  const token = crypto.randomBytes(32).toString("hex")
  return { token, hash: hashToken(token) }
}

export const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex")
