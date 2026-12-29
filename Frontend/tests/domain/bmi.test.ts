import { calculateBmi, IMPERIAL_UNIT, isBmiQuestion, measurementUnits, METRIC_UNIT } from "@/domain/bmi"

describe("calculateBmi", () => {
  it.each([["180"], ["1.8"]])("accepts a metric height of %s", (height) => {
    expect(calculateBmi(METRIC_UNIT, height, "72")).toMatchObject({ BMI: 22.22, category: "Normal range" })
  })

  it("converts pounds and inches", () => {
    expect(calculateBmi(IMPERIAL_UNIT, "70", "154")).toMatchObject({ BMI: 22.09, category: "Normal range" })
  })

  // The height of 100 cm makes the index equal to the weight
  it.each([
    [15.99, "UnderWeight (Severe thinness)"],
    [16, "UnderWeight (Moderate thinness)"],
    [16.95, "UnderWeight (Moderate thinness)"],
    [17, "UnderWeight (Mild thinness)"],
    [18.45, "UnderWeight (Mild thinness)"],
    [18.5, "Normal range"],
    [24.95, "Normal range"],
    [25, "OverWeight (Pre-obese)"],
    [29.95, "OverWeight (Pre-obese)"],
    [30, "Obese (Class 1)"],
    [35, "Obese (Class 2)"],
    [39.95, "Obese (Class 2)"],
    [40, "Obese (Class 3)"]
  ])("puts an index of %s into one category", (index, category) => {
    expect(calculateBmi(METRIC_UNIT, "100", String(index)).category).toBe(category)
  })
})

it("recognises the measurement question in rich text", () => {
  expect(isBmiQuestion("<p>Please fill your height and weight</p>")).toBe(true)
  expect(isBmiQuestion("<p>How do you sleep?</p>")).toBe(false)
})

it("splits the unit label into weight and height", () => {
  expect(measurementUnits(METRIC_UNIT)).toEqual({ weight: "KG", height: "Meters" })
  expect(measurementUnits("")).toEqual({ weight: "", height: "" })
})
