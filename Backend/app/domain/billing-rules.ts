import Stripe from "stripe"

import { badRequest } from "../exceptions/HttpException"
import { Charge } from "../interfaces/billing.interface"
import { User } from "../interfaces/user.interface"

const ACCESS_STATUSES = ["succeeded", "active", "trialing"]

/** The price in Stripe decides the amount. An amount sent by the client is never used. */
export const resolveCharge = (price: Stripe.Price): Charge => {
  if (!price.active || !price.unit_amount) throw badRequest("Please provide the valid priceId to process further")
  return {
    amount: price.unit_amount,
    currency: price.currency,
    productId: typeof price.product === "string" ? price.product : price.product.id
  }
}

export const grantsAccess = (status: string | undefined): boolean => ACCESS_STATUSES.includes(status ?? "")

/** A confirmed payment opens the content and starts the program. */
export const accessGrant = (now = new Date()): Pick<User, "isPaid" | "exerciseStartDate"> => ({
  isPaid: true,
  exerciseStartDate: now
})
