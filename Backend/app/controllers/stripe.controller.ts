import Stripe from "stripe"

import config from "../configurations/config"
import stripe from "../configurations/stripe"
import { badRequest } from "../exceptions/HttpException"
import { currentUser } from "../middleware/auth.middleware"
import StripeService, { CheckoutType } from "../services/stripe.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { requireEmail, requireString } from "../utils/validation"

const RECORD_CREATED = "Financial Record Created"

/** Returns a plain array, without the usual envelope, because the payment page expects it. */
const listProducts = asyncHandler(async (_req, res) => {
  res.json(await StripeService.listProducts())
})

const createSubscription = asyncHandler(async (req, res) => {
  const customerEmail = requireEmail({ email: req.body.customerEmail })
  const input = { stripeToken: requireString(req.body, "stripeToken"), planId: requireString(req.body, "planId"), customerEmail }
  sendSuccess(res, await StripeService.createSubscription(currentUser(req).id, input), RECORD_CREATED)
})

const upgradeSubscription = asyncHandler(async (req, res) => {
  const subscriptionId = requireString(req.body, "subscriptionId")
  const record = await StripeService.changeSubscription(currentUser(req).id, subscriptionId, requireString(req.body, "priceId"))
  sendSuccess(res, record, RECORD_CREATED)
})

const unsubscribe = asyncHandler(async (req, res) => {
  sendSuccess(res, await StripeService.cancelSubscription(currentUser(req).id), "Subscription cancelled.")
})

const chargeCard = asyncHandler(async (req, res) => {
  const record = await StripeService.chargeCard(currentUser(req).id, requireString(req.body, "token"), requireString(req.body, "priceId"))
  sendSuccess(res, record, RECORD_CREATED)
})

const isCheckoutType = (value: string): value is CheckoutType => value === "SUBSCRIPTION" || value === "ONE_TIME_PURCHASE"

const checkout = asyncHandler(async (req, res) => {
  const paymentType = requireString(req.body, "paymentType")
  if (!isCheckoutType(paymentType)) {
    throw badRequest("paymentType has to either of this two: 'SUBSCRIPTION' or 'ONE_TIME_PURCHASE'")
  }
  const intent = await StripeService.createCheckout(currentUser(req).id, paymentType, requireString(req.body, "priceId"))
  sendSuccess(res, { intent })
})

const verifiedEvent = (payload: Buffer, signature: unknown): Stripe.Event => {
  try {
    return stripe.webhooks.constructEvent(payload, String(signature), config.stripe.webhookSecret)
  } catch {
    throw badRequest("Webhook signature verification failed")
  }
}

/** Needs the raw request body, because Stripe signs the exact bytes. */
const handleWebhook = asyncHandler(async (req, res) => {
  await StripeService.handleEvent(verifiedEvent(req.body, req.headers["stripe-signature"]))
  sendSuccess(res, undefined, "Webhook event handled")
})

export default { listProducts, createSubscription, upgradeSubscription, unsubscribe, chargeCard, checkout, handleWebhook }
