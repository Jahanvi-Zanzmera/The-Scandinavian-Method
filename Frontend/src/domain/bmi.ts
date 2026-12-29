import { BmiData } from "@/libs/interfaces"

export const METRIC_UNIT = "KG & Meters"
export const IMPERIAL_UNIT = "Pounds & inches"
export const BMI_UNITS = [METRIC_UNIT, IMPERIAL_UNIT]

const BMI_QUESTION = "please fill your height and weight"
const WEIGHT_RISK = "People who are underweight appear to be at higher risk for migraine"

/** Upper limits are exclusive, and every value belongs to exactly one category. */
const CATEGORIES = [
  { below: 16, category: "UnderWeight (Severe thinness)", text: WEIGHT_RISK },
  { below: 17, category: "UnderWeight (Moderate thinness)", text: WEIGHT_RISK },
  { below: 18.5, category: "UnderWeight (Mild thinness)", text: WEIGHT_RISK },
  { below: 25, category: "Normal range", text: "" },
  { below: 30, category: "OverWeight (Pre-obese)", text: WEIGHT_RISK },
  { below: 35, category: "Obese (Class 1)", text: WEIGHT_RISK },
  { below: 40, category: "Obese (Class 2)", text: WEIGHT_RISK },
  { below: Infinity, category: "Obese (Class 3)", text: WEIGHT_RISK }
]

/** Metric heights are accepted in meters (1.8) and in centimeters (180). */
const toMeters = (height: number) => (height < 3 ? height : height / 100)

const calculateIndex = (unit: string, height: number, weight: number) =>
  unit === METRIC_UNIT ? weight / toMeters(height) ** 2 : (weight / height ** 2) * 703

export const calculateBmi = (unit: string, height: string, weight: string): BmiData => {
  const BMI = Number(calculateIndex(unit, Number(height), Number(weight)).toFixed(2))
  const match = CATEGORIES.find(({ below }) => BMI < below) ?? CATEGORIES[CATEGORIES.length - 1]
  return { unit, height, weight, BMI, category: match.category, text: match.text }
}

/** The question that asks for body measurements is recognised by its title, which can contain markup. */
export const isBmiQuestion = (title: string): boolean =>
  title.replace(/<[^>]*>/g, "").trim().toLowerCase() === BMI_QUESTION

export const measurementUnits = (unit: string) => {
  const [weight = "", height = ""] = unit.split("&").map((part) => part.trim())
  return { weight, height }
}
