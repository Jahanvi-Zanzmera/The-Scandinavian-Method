import cors from "cors"
import express, { Express, RequestHandler } from "express"
import helmet from "helmet"

import config from "./configurations/config"
import logging from "./configurations/logging"
import passport, { configurePassport } from "./configurations/passport"
import StripeController from "./controllers/stripe.controller"
import { errorHandler, routeNotFound } from "./middleware/error.middleware"
import adminRoutes from "./routes/admin.route"
import authRoutes from "./routes/auth.route"
import exerciseRoutes from "./routes/exercise.route"
import { exerciseInformationRoutes, nutritionInformationRoutes } from "./routes/information.route"
import nutritionExampleRoutes from "./routes/nutrition-example.route"
import programRoutes from "./routes/program.route"
import questionnaireRoutes from "./routes/questionnaire.route"
import statsRoutes from "./routes/stats.route"
import stressManagementRoutes from "./routes/stress-management.route"
import stripeRoutes from "./routes/stripe.route"
import { categoryRoutes, microCategoryRoutes, subCategoryRoutes } from "./routes/taxonomy.route"
import userRoutes from "./routes/user.route"

const NAMESPACE = "Scandinavian Server"

const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
const isDeployed = ["production", "staging"].includes(config.environment)

/** Only our own web apps may call the API from a browser. */
const allowedOrigins = [config.clients.app, config.clients.admin, ...(isDeployed ? [] : [LOCAL_ORIGIN])].filter(Boolean)

/** Logs the matched route only. URLs can contain emails, search text and one-time tokens. */
const requestLogger: RequestHandler = (req, res, next) => {
  res.on("finish", () => {
    const route: unknown = req.route?.path
    logging.info(NAMESPACE, `${req.method} ${req.baseUrl}${typeof route === "string" ? route : ""} ${res.statusCode}`)
  })
  next()
}

export const createApp = (): Express => {
  const app = express()
  app.set("trust proxy", config.server.trustProxy)
  configurePassport()

  app.use(helmet())
  app.use(cors({ origin: allowedOrigins, exposedHeaders: ["auth-token"] }))
  app.use(requestLogger)

  // Has to come before the JSON parser, which would consume the raw body
  app.post("/stripe-hooks", express.raw({ type: "*/*" }), StripeController.handleWebhook)

  app.use(express.json())
  app.use(passport.initialize())

  app.use("/auth", authRoutes)
  app.use("/admin", adminRoutes)
  app.use("/category", categoryRoutes)
  app.use("/subCategory", subCategoryRoutes)
  app.use("/microCategory", microCategoryRoutes)
  app.use("/nutritionInformation", nutritionInformationRoutes)
  app.use("/exerciseInformation", exerciseInformationRoutes)
  app.use("/nutritionExample", nutritionExampleRoutes)
  app.use("/questionnaire", questionnaireRoutes)
  app.use("/exercise", exerciseRoutes)
  app.use("/stressManagement", stressManagementRoutes)
  app.use("/program", programRoutes)
  app.use("/financial", stripeRoutes)
  app.use("/stats", statsRoutes)
  app.use("/user", userRoutes)

  app.get("/", (_req, res) => {
    res.json({ message: "Welcome to Scandinavian-Backend Application." })
  })

  app.use(routeNotFound)
  app.use(errorHandler)
  return app
}
