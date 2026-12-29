import Stripe from "stripe"

import config from "./config"

const stripe = new Stripe(config.stripe.secret || "not-configured", {
  apiVersion: config.stripe.apiVersion as Stripe.LatestApiVersion
})

export default stripe
