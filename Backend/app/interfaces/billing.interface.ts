/** The amount to charge, always resolved on the server. */
export interface Charge {
  amount: number
  currency: string
  productId: string
}
