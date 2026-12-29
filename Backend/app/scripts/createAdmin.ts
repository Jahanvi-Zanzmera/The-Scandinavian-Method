/**
 * Creates the first admin account. Further admins are created through the API.
 * Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
 */
import mongoose from "mongoose"

import config from "../configurations/config"
import logging from "../configurations/logging"
import userService from "../services/user.service"
import { requireEmail, requireNewPassword } from "../utils/validation"

const NAMESPACE = "Create admin"

const run = async () => {
  const input = { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }
  const account = { email: requireEmail(input), password: requireNewPassword(input), isVerified: true }
  await mongoose.connect(config.mongo.url)
  await userService.createAdmin(account)
  logging.info(NAMESPACE, "Admin account created")
}

run()
  .catch((error: Error) => {
    logging.error(NAMESPACE, error.message)
    process.exitCode = 1
  })
  .finally(() => { void mongoose.disconnect() })
