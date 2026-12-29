import Stripe from "stripe"

import stripe from "../configurations/stripe"
import { accessGrant, grantsAccess, resolveCharge } from "../domain/billing-rules"
import { badRequest, orNotFound } from "../exceptions/HttpException"
import { UserFinancial as FinancialRecord } from "../interfaces/userFinancial.interface"
import User from "../models/user.model"
import UserFinancial from "../models/userFinancial.model"

const idOf = (reference: string | { id?: string } | null | undefined) =>
  typeof reference === "string" ? reference : reference?.id

const listProducts = async () => {
  const [products, plans] = await Promise.all([stripe.products.list({}), stripe.plans.list({})])
  const plansByAmount = [...plans.data].sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0))
  return await Promise.all(products.data.map(async (product) => {
    const priceId = idOf(product.default_price)
    return {
      ...product,
      plans: plansByAmount.filter((plan) => plan.product === product.id),
      price: priceId ? await stripe.prices.retrieve(priceId) : null
    }
  }))
}

/** Stores the payment and opens the content when the payment has succeeded. */
const recordPayment = async (record: FinancialRecord) => {
  const created = await UserFinancial.create(record)
  if (grantsAccess(record.status)) await User.findByIdAndUpdate(record.userId, { $set: accessGrant() })
  return created
}

const toFinancialRecord = (userId: string, subscription: Stripe.Subscription, planId: string): FinancialRecord => ({
  userId,
  currency: subscription.currency,
  stripeCustomer: idOf(subscription.customer),
  planId,
  amount: subscription.items.data[0].price.unit_amount,
  status: subscription.status,
  subscriptionId: subscription.id,
  paymentType: "recurring"
})

const createSubscription = async (userId: string, input: { stripeToken: string, customerEmail: string, planId: string }) => {
  const customer = await stripe.customers.create({ source: input.stripeToken, email: input.customerEmail })
  const subscription = await stripe.subscriptions.create({ customer: customer.id, items: [{ plan: input.planId }] })
  return await recordPayment(toFinancialRecord(userId, subscription, input.planId))
}

const cancelSubscription = async (userId: string) => {
  const record = await UserFinancial
    .findOne({ userId, paymentType: "recurring", status: { $in: ["active", "succeeded"] }, subscriptionId: { $ne: null } })
    .sort({ createdAt: -1 })
  if (!record?.subscriptionId) throw badRequest("No active subscription")

  await stripe.subscriptions.update(record.subscriptionId, { cancel_at_period_end: true })
  return await UserFinancial.findByIdAndUpdate(record._id, { status: "canceled" }, { new: true })
}

const changeSubscription = async (userId: string, subscriptionId: string, priceId: string) => {
  // The subscription id comes from the client, so it must belong to the current user
  orNotFound(await UserFinancial.findOne({ userId, subscriptionId }), "No active subscription")

  const current = await stripe.subscriptions.retrieve(subscriptionId)
  const updated = await stripe.subscriptions.update(current.id, {
    cancel_at_period_end: false,
    proration_behavior: "create_prorations",
    items: [{ id: current.items.data[0].id, price: priceId }]
  })
  // A plan change does not restart the program, so only the record is stored
  return await UserFinancial.create(toFinancialRecord(userId, updated, priceId))
}

const chargeCard = async (userId: string, token: string, priceId: string) => {
  const { amount, currency, productId } = resolveCharge(await stripe.prices.retrieve(priceId))
  const charge = await stripe.charges.create({ amount, currency, source: token })
  return await recordPayment({
    userId,
    amount,
    currency,
    planId: productId,
    stripeReference: charge.id,
    payment_method: charge.payment_method,
    payment_method_details: charge.payment_method_details,
    receipt_url: charge.receipt_url,
    status: charge.status,
    source: charge.source?.id,
    paymentType: "one-time"
  })
}

const findOrCreateCustomer = async (userId: string): Promise<string> => {
  const user = orNotFound(await User.findById(userId), "User details not found")
  if (user.stripeCustomerId) return user.stripeCustomerId

  const customer = await stripe.customers.create({ email: user.email })
  await User.findByIdAndUpdate(userId, { $set: { stripeCustomerId: customer.id } })
  return customer.id
}

export type CheckoutType = "SUBSCRIPTION" | "ONE_TIME_PURCHASE"

/** Prepares a payment. Only the fields that Stripe Elements needs are returned. */
const createCheckout = async (userId: string, paymentType: CheckoutType, priceId: string) => {
  const { amount, currency, productId } = resolveCharge(await stripe.prices.retrieve(priceId))
  const customer = await findOrCreateCustomer(userId)
  const metadata = { userId, gateway: "STRIPE", product: productId, price: priceId }

  const intent = paymentType === "SUBSCRIPTION"
    ? await stripe.setupIntents.create({ customer, metadata: { ...metadata, action: "SUBSCRIPTION_MADE" } })
    : await stripe.paymentIntents.create({
      customer,
      amount,
      currency,
      setup_future_usage: "off_session",
      metadata: { ...metadata, action: "ONE_TIME_PAYMENT" }
    })
  return { id: intent.id, client_secret: intent.client_secret }
}

const recordOneTimePayment = async (intent: Stripe.PaymentIntent) =>
  await recordPayment({
    userId: intent.metadata.userId,
    currency: intent.currency,
    stripeCustomer: idOf(intent.customer),
    planId: intent.metadata.product,
    amount: intent.amount,
    status: "succeeded",
    subscriptionId: null,
    stripeReference: intent.id,
    paymentType: "one-time"
  })

const recordFirstSubscriptionPayment = async (intent: Stripe.PaymentIntent) => {
  const invoiceId = idOf(intent.invoice)
  if (!invoiceId) return

  const user = orNotFound(await User.findOne({ stripeCustomerId: idOf(intent.customer) }), "User details not found")
  const invoice = await stripe.invoices.retrieve(invoiceId)
  const line = invoice.lines.data[0]
  await recordPayment({
    userId: String(user._id),
    currency: line?.plan?.currency,
    stripeCustomer: idOf(invoice.customer),
    planId: line?.plan?.id,
    amount: invoice.amount_paid,
    status: "succeeded",
    subscriptionId: idOf(line?.subscription),
    stripeReference: intent.id,
    paymentType: line?.type === "subscription" ? "recurring" : "one-time"
  })
}

const handlePaymentSucceeded = async (intent: Stripe.PaymentIntent) => {
  // Stripe can deliver an event more than once, and a repeat must not restart the program
  if (await UserFinancial.exists({ stripeReference: intent.id })) return

  if (intent.metadata.action === "ONE_TIME_PAYMENT") await recordOneTimePayment(intent)
  else if (intent.description === "Subscription creation") await recordFirstSubscriptionPayment(intent)
}

const handleSetupSucceeded = async (intent: Stripe.SetupIntent) => {
  const customer = idOf(intent.customer)
  if (intent.metadata?.action !== "SUBSCRIPTION_MADE" || !customer) return

  const { userId, product, price } = intent.metadata
  await stripe.subscriptions.create({
    customer,
    items: [{ price }],
    default_payment_method: idOf(intent.payment_method),
    metadata: { userId, action: "SUBSCRIPTION_MADE", product, gateway: "STRIPE" },
    collection_method: "charge_automatically"
  }, { idempotencyKey: `subscription-${intent.id}` })
}

const handleEvent = async (event: Stripe.Event) => {
  if (event.type === "payment_intent.succeeded") await handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent)
  if (event.type === "setup_intent.succeeded") await handleSetupSucceeded(event.data.object as Stripe.SetupIntent)
}

export default {
  listProducts,
  createSubscription,
  cancelSubscription,
  changeSubscription,
  chargeCard,
  createCheckout,
  handleEvent
}
