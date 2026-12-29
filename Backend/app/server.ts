import mongoose from "mongoose"

import { createApp } from "./app"
import config, { assertValidConfig } from "./configurations/config"
import logging from "./configurations/logging"

const NAMESPACE = "Scandinavian Server"

const start = async () => {
  assertValidConfig()
  await mongoose.connect(config.mongo.url)
  logging.info(NAMESPACE, "Scandinavian DB Connected")

  createApp().listen(config.server.port, () => {
    logging.info(NAMESPACE, `Server is running on port ${config.server.port}`)
  })
}

start().catch((error: Error) => {
  logging.error(NAMESPACE, error.message)
  process.exit(1)
})
