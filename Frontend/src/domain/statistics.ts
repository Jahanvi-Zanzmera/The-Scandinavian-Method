import moment from "moment"

export type RevenuePeriod = "this-year" | "month" | "last-month" | "last-6-months" | "last-12-months"

const seconds = (time: moment.Moment) => time.format("X")

/** Returns the period as Unix timestamps in seconds. */
export const revenuePeriod = (period: RevenuePeriod, now = moment()): { startTime: string, endTime: string } => {
  const startOfMonth = (monthsAgo: number) => now.clone().subtract(monthsAgo, "months").startOf("month")
  switch (period) {
    case "this-year":
      return { startTime: seconds(now.clone().startOf("year")), endTime: seconds(now) }
    case "last-month":
      return { startTime: seconds(startOfMonth(1)), endTime: seconds(startOfMonth(1).endOf("month")) }
    case "last-6-months":
      return { startTime: seconds(startOfMonth(6)), endTime: seconds(now) }
    case "last-12-months":
      return { startTime: seconds(startOfMonth(12)), endTime: seconds(now) }
    default:
      return { startTime: seconds(startOfMonth(0)), endTime: seconds(now) }
  }
}

/** Share of users who have paid, in percent with two decimals. */
export const conversionRate = (paidUsers: number, totalUsers: number): number =>
  totalUsers === 0 ? 0 : Number(((paidUsers / totalUsers) * 100).toFixed(2))
