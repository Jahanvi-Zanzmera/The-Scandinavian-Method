import express, { RequestHandler } from "express"

import config from "../configurations/config"
import passport from "../configurations/passport"
import AuthController from "../controllers/auth.controller"
import { notFound } from "../exceptions/HttpException"
import { accountLimiter, authLimiter } from "../middleware/rateLimit.middleware"

const router = express.Router()

const onlyIfConfigured = (provider: "google" | "facebook"): RequestHandler => (_req, _res, next) => {
  const { clientID, clientSecret } = config.oauth[provider]
  next(clientID && clientSecret ? undefined : notFound(`${provider} login is not available`))
}

router.use(authLimiter)

router.post("/adminLogin", accountLimiter, AuthController.startAdminLogin)
router.post("/resendAdminLogin", accountLimiter, AuthController.resendAdminLogin)
router.get("/checkAuthentication/:email/:loginSecure", AuthController.completeAdminLogin)

router.post("/register", accountLimiter, AuthController.register)
router.get("/verify/:token", AuthController.verifyEmail)
router.post("/login", accountLimiter, AuthController.login)
router.post("/forgot-password", accountLimiter, AuthController.forgotPassword)
router.post("/reset-password/:token", accountLimiter, AuthController.resetPassword)

router.post("/facebook", onlyIfConfigured("facebook"), passport.authenticate("facebookToken", { session: false }), AuthController.facebookLogin)
router.get("/google", onlyIfConfigured("google"), passport.authenticate("google", { scope: ["profile", "email"], session: false }))
router.get("/googleRedirect", onlyIfConfigured("google"), passport.authenticate("google", { session: false }), AuthController.googleLogin)

export default router
