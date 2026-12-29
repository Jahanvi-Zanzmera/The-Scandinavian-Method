import { measurementUnits } from "@/domain/bmi"
import { BmiData } from "@/libs/interfaces"

/** Label and value of each body measurement. */
export const bmiRows = (bmi: BmiData | undefined): Array<[string, string]> => {
  const units = measurementUnits(bmi?.unit ?? "")
  return [
    ["Height", `${bmi?.height ?? ""} ${units.height}`.trim()],
    ["Weight", `${bmi?.weight ?? ""} ${units.weight}`.trim()],
    ["BMI", String(bmi?.BMI ?? "")],
    ["Category", bmi?.category ?? ""]
  ]
}
