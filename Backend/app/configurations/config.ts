import path from "path"

import * as dotenv from "dotenv"

dotenv.config({ path: path.join(__dirname, "../../.env") })

const env = (name: string, fallback = "") => process.env[name] || fallback

const isLocalHost = (host: string) => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)

/** Hostnames are configured without a scheme. Everything except localhost is served over HTTPS. */
const toOrigin = (host: string) => (host ? `${isLocalHost(host) ? "http" : "https"}://${host}` : "")

const mongoUrl = () => {
  const username = env("MONGO_USERNAME")
  const password = env("MONGO_PASSWORD")
  const host = env("MONGO_URL")
  return username && password ? `mongodb://${username}:${password}@${host}` : host
}

const config = {
  environment: env("NODE_ENV", "development"),
  server: {
    port: Number(env("SERVER_PORT", "5000")),
    publicUrl: env("API_PUBLIC_URL").replace(/\/$/, ""),
    /** Number of reverse proxies in front of the API. Needed for correct client IPs in rate limiting. */
    trustProxy: Number(env("TRUST_PROXY", "0"))
  },
  clients: {
    app: toOrigin(env("FRONTEND_HOSTNAME")),
    admin: toOrigin(env("ADMIN_DASHBOARD_HOSTNAME"))
  },
  mongo: { url: mongoUrl() },
  jwt: {
    secret: env("JWT_SECRET"),
    adminExpiresIn: env("ACCESS_TOKEN_LIFE", "1d"),
    patientExpiresIn: "14d"
  },
  sendGrid: {
    apiKey: env("SENDGRID_API_KEY"),
    from: { email: env("SENDGRID_FROM_EMAIL"), name: "Cure Migraine" }
  },
  stripe: {
    secret: env("STRIPE_API_SECRET"),
    apiVersion: env("STRIPE_API_VERSION", "2022-08-01"),
    webhookSecret: env("WEBHOOK_ENDPOINT_SECRET")
  },
  s3: {
    accessKeyId: env("ACCESS_KEY_ID"),
    secretAccessKey: env("SECRET_ACCESS_KEY"),
    bucket: env("BUCKET"),
    region: "us-east-1"
  },
  oauth: {
    google: { clientID: env("GOOGLECLIENTID"), clientSecret: env("GOOGLECLIENTSECRET") },
    facebook: { clientID: env("FACEBOOK_APP_ID"), clientSecret: env("FACEBOOK_APP_SECRET") }
  }
}

const MIN_SECRET_LENGTH = 32

/** Fails fast at startup instead of running with insecure or missing settings. */
export const assertValidConfig = () => {
  const required: Record<string, string> = {
    MONGO_URL: config.mongo.url,
    JWT_SECRET: config.jwt.secret,
    API_PUBLIC_URL: config.server.publicUrl,
    FRONTEND_HOSTNAME: config.clients.app,
    ADMIN_DASHBOARD_HOSTNAME: config.clients.admin,
    SENDGRID_API_KEY: config.sendGrid.apiKey,
    SENDGRID_FROM_EMAIL: config.sendGrid.from.email,
    STRIPE_API_SECRET: config.stripe.secret,
    WEBHOOK_ENDPOINT_SECRET: config.stripe.webhookSecret,
    BUCKET: config.s3.bucket
  }
  const missing = Object.keys(required).filter((name) => !required[name])
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`)
  }
  if (config.jwt.secret.length < MIN_SECRET_LENGTH || config.jwt.secret.includes("-----BEGIN")) {
    throw new Error(`JWT_SECRET must be a random string of at least ${MIN_SECRET_LENGTH} characters, not a PEM key`)
  }
}

export default config
