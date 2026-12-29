import Stripe from "stripe"

import { fakeModel, FakeModel } from "../support/fakeModel"
import { IDS, request, tokenFor } from "../support/http"
import { accounts } from "../support/users"

jest.mock("../../app/models/user.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/userFinancial.model", () => ({ __esModule: true, default: fakeModel() }))

import { createApp } from "../../app/app"
import stripe from "../../app/configurations/stripe"
import { grantsAccess, resolveCharge } from "../../app/domain/billing-rules"
import UserModel from "../../app/models/user.model"
import FinancialModel from "../../app/models/userFinancial.model"

const User = UserModel as unknown as FakeModel
const Financial = FinancialModel as unknown as FakeModel
const app = createApp()
const token = tokenFor(IDS.unpaidPatient, "patient")
const price = { id: "price_1", active: true, unit_amount: 4900, currency: "usd", product: "prod_1" }
const payer = () => User.store.find(({ _id }) => _id === IDS.unpaidPatient) as Record<string, any>

const mockStripe = (target: any, method: string, result: unknown) => jest.spyOn(target, method).mockResolvedValue(result as never)

const sendEvent = (type: string, object: object, secret = process.env.WEBHOOK_ENDPOINT_SECRET as string) => {
  const event = { id: "evt_1", object: "event", type, data: { object } }
  const signature = stripe.webhooks.generateTestHeaderString({ payload: JSON.stringify(event), secret })
  return request(app, "POST", "/stripe-hooks", { body: event, headers: { "stripe-signature": signature } })
}

beforeEach(() => {
  jest.restoreAllMocks()
  User.seed(...accounts())
  Financial.seed()
})

describe("billing rules", () => {
  it("rejects inactive and free prices", () => {
    expect(() => resolveCharge({ ...price, active: false } as unknown as Stripe.Price)).toThrow()
    expect(() => resolveCharge({ ...price, unit_amount: 0 } as unknown as Stripe.Price)).toThrow()
  })

  it.each([["succeeded", true], ["active", true], ["trialing", true], ["failed", false], ["incomplete", false], [undefined, false]])(
    "status %s grants access: %s", (status, expected) => expect(grantsAccess(status)).toBe(expected)
  )
})

describe("card payments", () => {
  it("charges the amount stored in Stripe, not an amount from the client", async () => {
    mockStripe(stripe.prices, "retrieve", price)
    const create = mockStripe(stripe.charges, "create", { id: "ch_1", status: "succeeded" })
    const { status } = await request(app, "POST", "/financial/charge", { token, body: { token: "tok", priceId: "price_1", amount: 1 } })
    expect(status).toBe(200)
    expect(create).toHaveBeenCalledWith({ amount: 4900, currency: "usd", source: "tok" })
    expect(payer().isPaid).toBe(true)
  })

  it("does not open the content when the payment has not succeeded", async () => {
    mockStripe(stripe.prices, "retrieve", price)
    mockStripe(stripe.charges, "create", { id: "ch_1", status: "pending" })
    await request(app, "POST", "/financial/charge", { token, body: { token: "tok", priceId: "price_1" } })
    expect(payer().isPaid).toBeUndefined()
  })

  it("does not change a subscription of another user", async () => {
    Financial.seed({ _id: "f1", userId: IDS.patient, subscriptionId: "sub_1" })
    const update = mockStripe(stripe.subscriptions, "update", {})
    const { status } = await request(app, "POST", "/financial/upgradeSubscription", { token, body: { subscriptionId: "sub_1", priceId: "price_1" } })
    expect(status).toBe(404)
    expect(update).not.toHaveBeenCalled()
  })
})

describe("webhook", () => {
  const intent = {
    id: "pi_1", amount: 4900, currency: "usd", customer: "cus_1",
    metadata: { action: "ONE_TIME_PAYMENT", userId: IDS.unpaidPatient, product: "prod_1" }
  }

  it("rejects an event with a wrong signature", async () => {
    expect((await sendEvent("payment_intent.succeeded", intent, "whsec_wrong")).status).toBe(400)
    expect(payer().isPaid).toBeUndefined()
  })

  it("records a payment once, even when Stripe repeats the event", async () => {
    expect((await sendEvent("payment_intent.succeeded", intent)).status).toBe(200)
    const { exerciseStartDate } = payer()
    expect(payer().isPaid).toBe(true)
    expect((await sendEvent("payment_intent.succeeded", intent)).status).toBe(200)
    expect(Financial.store).toHaveLength(1)
    expect(payer().exerciseStartDate).toBe(exerciseStartDate)
  })

  it("starts a subscription with the card that was just saved", async () => {
    const create = mockStripe(stripe.subscriptions, "create", {})
    await sendEvent("setup_intent.succeeded", {
      id: "seti_1", customer: "cus_1", payment_method: "pm_1",
      metadata: { action: "SUBSCRIPTION_MADE", userId: IDS.unpaidPatient, product: "prod_1", price: "price_1" }
    })
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ customer: "cus_1", default_payment_method: "pm_1", items: [{ price: "price_1" }] }),
      { idempotencyKey: "subscription-seti_1" }
    )
  })
})
