import { SelectOptionInterface } from "@/libs/interfaces"

export const getAgeOptions = (from: number, to: number): SelectOptionInterface[] =>
  Array.from({ length: to - from + 1 }, (_unused, index) => ({ title: String(from + index), value: from + index }))

/** Returns the distinct values in their original order. */
export const unique = <T>(values: T[]): T[] => Array.from(new Set(values))

/** Adds the value, or removes it when it is already in the list. */
export const toggleValue = (values: string[], value: string): string[] =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value]

/** Tags are stored as text or as `{ title }`, depending on their age. */
export const tagTitle = (tag: string | { title: string }): string => (typeof tag === "string" ? tag : tag.title)

/** Amounts are stored in the smallest currency unit. */
export const formatAmount = (amount: number): string => (Math.round(amount) / 100).toFixed(2)
