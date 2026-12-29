import { formatAmount, getAgeOptions, tagTitle, toggleValue, unique } from "@/libs/helpers"
import { isValidPassword } from "@/libs/passwords"

it("lists both ends of the age range", () => {
  expect(getAgeOptions(16, 18).map(({ value }) => value)).toEqual([16, 17, 18])
})

it("works with lists of values", () => {
  expect(unique(["a", "b", "a"])).toEqual(["a", "b"])
  expect(toggleValue(["a"], "b")).toEqual(["a", "b"])
  expect(toggleValue(["a", "b"], "a")).toEqual(["b"])
})

it("reads both formats of a tag", () => {
  expect([tagTitle("Neck"), tagTitle({ title: "Neck" })]).toEqual(["Neck", "Neck"])
})

it("formats amounts with two decimals", () => {
  expect([formatAmount(9900), formatAmount(1050), formatAmount(5)]).toEqual(["99.00", "10.50", "0.05"])
})

it.each([["abcdefg1", true], ["abcdef1", false], ["abcdefgh", false], ["12345678", false]])("checks the password %s", (password, expected) => {
  expect(isValidPassword(password)).toBe(expected)
})
