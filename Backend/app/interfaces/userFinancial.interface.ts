import mongoose from "mongoose"

export interface UserFinancial {
  userId: string
  paymentType: "recurring" | "one-time"
  amount?: number | null
  currency?: string
  status?: string
  stripeCustomer?: string
  stripeReference?: string
  planId?: string
  subscriptionId?: string | null
  payment_method?: string | null
  payment_method_details?: object | null
  receipt_url?: string | null
  source?: string
}

export interface UserFinancialDocument extends UserFinancial, mongoose.Document {}
