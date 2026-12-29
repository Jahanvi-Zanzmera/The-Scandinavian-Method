import { Request } from "express"
import passport from "passport"
import FacebookTokenStrategy from "passport-facebook-token"
import { Strategy as GoogleStrategy, StrategyOptions } from "passport-google-oauth20"

import User from "../models/user.model"
import { createState, isValidState } from "../utils/oauthState"

import config from "./config"

interface SocialProfile {
  method: "google" | "facebook"
  id: string
  email?: string
  firstName?: string
  lastName?: string
}

const findOrCreateUser = async ({ method, id, email, firstName, lastName }: SocialProfile) => {
  const existing = await User.findOne({ [`${method}.id`]: id })
  if (existing) return existing
  if (!email) throw new Error(`The ${method} account has no email address`)

  // An existing account with this email is not linked: the unique index rejects the duplicate.
  return await User.create({ method, email, firstName, lastName, role: "patient", [method]: { id } })
}

/** Keeps the OAuth `state` in a signed cookie, so no server-side session is needed. */
const stateStore = {
  store(req: Request, callback: (error: Error | null, state?: string) => void) {
    callback(null, createState(req))
  },
  verify(req: Request, state: string, callback: (error: Error | null, ok?: boolean, info?: object) => void) {
    callback(null, isValidState(req, state), { message: "Invalid OAuth state" })
  }
}

/** Registers only the providers that have credentials. */
export const configurePassport = () => {
  const { google, facebook } = config.oauth

  if (facebook.clientID && facebook.clientSecret) {
    passport.use("facebookToken", new FacebookTokenStrategy(facebook, (_accessToken, _refreshToken, profile, done) => {
      findOrCreateUser({
        method: "facebook",
        id: profile.id,
        email: profile.emails?.[0]?.value,
        firstName: profile.name?.givenName,
        lastName: profile.name?.familyName
      }).then((user) => done(null, user), done)
    }))
  }

  if (google.clientID && google.clientSecret) {
    const options = { ...google, callbackURL: `${config.server.publicUrl}/auth/googleRedirect`, store: stateStore }
    passport.use(new GoogleStrategy(options as unknown as StrategyOptions, (_accessToken, _refreshToken, profile, done) => {
      findOrCreateUser({
        method: "google",
        id: profile.id,
        email: profile._json.email,
        firstName: profile._json.given_name,
        lastName: profile._json.family_name
      }).then((user) => done(null, user), (error: Error) => done(error))
    }))
  }
}

export default passport
