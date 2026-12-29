import { BmiData, User } from "../interfaces/user.interface"

const DAY_MS = 24 * 60 * 60 * 1000

export type CheckpointDays = 30 | 60 | 90

interface AssessmentFields {
  answers: "questionnaireAnswers" | `questionnaireAnswersAfter${CheckpointDays}Days`
  report: "reportBlock" | `reportBlockAfter${CheckpointDays}Days`
  bmi: "bmiData" | `bmiAfter${CheckpointDays}Data`
}

export const BASELINE: AssessmentFields = { answers: "questionnaireAnswers", report: "reportBlock", bmi: "bmiData" }

const CHECKPOINTS: Record<CheckpointDays, AssessmentFields> = {
  30: { answers: "questionnaireAnswersAfter30Days", report: "reportBlockAfter30Days", bmi: "bmiAfter30Data" },
  60: { answers: "questionnaireAnswersAfter60Days", report: "reportBlockAfter60Days", bmi: "bmiAfter60Data" },
  90: { answers: "questionnaireAnswersAfter90Days", report: "reportBlockAfter90Days", bmi: "bmiAfter90Data" }
}

/** Returns the storage fields of a progress assessment, or null for an unknown period. */
export const findCheckpoint = (days: number): AssessmentFields | null => CHECKPOINTS[days as CheckpointDays] ?? null

/** A checkpoint opens on the day after the period has passed, counted in whole UTC days. */
export const isCheckpointReached = (startDate: Date | undefined, days: number, now = new Date()): boolean => {
  if (!startDate) return false
  const limit = new Date(now.getTime() - days * DAY_MS)
  limit.setUTCHours(0, 0, 0, 0)
  return startDate.getTime() < limit.getTime()
}

const parseBmi = (answer: string | undefined): BmiData | null => {
  try {
    const parsed = JSON.parse(answer ?? "")
    return parsed && typeof parsed === "object" ? parsed : null
  } catch {
    return null
  }
}

/** Finds BMI results that were answered in a questionnaire but not yet copied to the profile. */
export const collectMissingBmi = (user: User, bodyQuestionId: string): Partial<User> => {
  const updates: Partial<User> = {}
  for (const fields of [BASELINE, ...Object.values(CHECKPOINTS)]) {
    if (user[fields.bmi]) continue
    const bmi = parseBmi(user[fields.answers]?.[bodyQuestionId]?.answer)
    if (bmi) updates[fields.bmi] = bmi
  }
  return updates
}
