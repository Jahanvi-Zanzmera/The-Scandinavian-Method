import stripe from "../configurations/stripe"
import User from "../models/user.model"
import UserFinancial from "../models/userFinancial.model"

const countUsers = async () => await User.countDocuments({ isDeleted: false })

/** Returns one id per paying user. The dashboard shows the number of entries. */
const listPaidUserIds = async () => await UserFinancial.distinct("userId")

/** Adds up all payouts in the period, in the smallest currency unit. */
const sumPayouts = async (startTime: number, endTime: number) => {
  let total = 0
  for await (const payout of stripe.payouts.list({ created: { gte: startTime, lte: endTime }, limit: 100 })) {
    total += payout.amount
  }
  return total
}

export default { countUsers, listPaidUserIds, sumPayouts }
