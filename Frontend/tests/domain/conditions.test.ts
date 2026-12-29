import { addCondition, areConditionsComplete, findFreeOptions } from "@/domain/conditions"

it("gives every new condition its own id, also after one was removed", () => {
  const conditions = addCondition(addCondition(addCondition([])))
  expect(conditions.map(({ id }) => id)).toEqual([1, 2, 3])
  expect(addCondition(conditions.slice(1)).map(({ id }) => id)).toEqual([2, 3, 4])
})

it("needs an answer for every condition", () => {
  const [condition] = addCondition([])
  expect(areConditionsComplete([])).toBe(true)
  expect(areConditionsComplete([condition])).toBe(false)
  expect(areConditionsComplete([{ ...condition, selectedOption: "Yes" }])).toBe(true)
})

it("offers only options without a condition", () => {
  const [condition] = addCondition([])
  expect(findFreeOptions(["Yes", "No"], [{ ...condition, selectedOption: "Yes" }])).toEqual(["No"])
})
