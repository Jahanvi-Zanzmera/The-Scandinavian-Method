import moment from "moment"

import { conversionRate, RevenuePeriod, revenuePeriod } from "@/domain/statistics"

const NOW = moment("2024-05-15T12:00:00")

it.each<[RevenuePeriod, string, string]>([
  ["this-year", "2024-01-01T00:00:00", "2024-05-15T12:00:00"],
  ["month", "2024-05-01T00:00:00", "2024-05-15T12:00:00"],
  ["last-month", "2024-04-01T00:00:00", "2024-04-30T23:59:59"],
  ["last-6-months", "2023-11-01T00:00:00", "2024-05-15T12:00:00"],
  ["last-12-months", "2023-05-01T00:00:00", "2024-05-15T12:00:00"]
])("calculates the period %s", (period, start, end) => {
  expect(revenuePeriod(period, NOW)).toEqual({ startTime: moment(start).format("X"), endTime: moment(end).format("X") })
})

it("calculates the conversion rate, also without users", () => {
  expect(conversionRate(1, 3)).toBe(33.33)
  expect(conversionRate(0, 0)).toBe(0)
})
