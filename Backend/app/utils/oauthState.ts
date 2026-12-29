import crypto from "crypto"

import { Request } from "express"

import config from "../configurations/config"

const COOKIE_NAME = "oauth_state"
const MAX_AGE_MS = 10 * 60 * 1000

const signatureOf = (state: string) => crypto.createHmac("sha256", config.jwt.secret).update(state).digest("hex")

const readCookie = (req: Request) =>
  req.headers.cookie?.split("; ").find((cookie) => cookie.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1)

export const createState = (req: Request) => {
  const state = crypto.randomBytes(24).toString("hex")
  req.res?.cookie(COOKIE_NAME, signatureOf(state), {
    httpOnly: true,
    maxAge: MAX_AGE_MS,
    path: "/auth",
    sameSite: "lax",
    secure: config.server.publicUrl.startsWith("https")
  })
  return state
}

export const isValidState = (req: Request, state: string) => {
  const cookie = readCookie(req)
  req.res?.clearCookie(COOKIE_NAME, { path: "/auth" })
  return Boolean(state) && cookie === signatureOf(state)
}
