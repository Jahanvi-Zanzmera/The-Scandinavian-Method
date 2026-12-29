import rateLimit from "express-rate-limit"

const WINDOW_MS = 15 * 60 * 1000
const message = { status: false, message: "Too many requests. Please try again later." }
const shared = { windowMs: WINDOW_MS, standardHeaders: true, legacyHeaders: false, message }

/** Overall ceiling for the authentication endpoints, per client address. */
export const authLimiter = rateLimit({ ...shared, limit: 300 })

/** Stops password guessing and email flooding for one account from one address. */
export const accountLimiter = rateLimit({
  ...shared,
  limit: 10,
  keyGenerator: (req) => `${req.ip}:${req.path}:${String(req.body?.email).toLowerCase()}`
})
