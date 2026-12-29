import { BmiData, User } from "../interfaces/user.interface"
import Questionnaire from "../models/questionnaire.model"

import { ALL_ASSESSMENTS } from "./assessment-fields"

const DAY_MS = 24 * 60 * 60 * 1000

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
  for (const fields of ALL_ASSESSMENTS) {
    if (user[fields.bmi]) continue
    const bmi = parseBmi(user[fields.answers]?.[bodyQuestionId]?.answer)
    if (bmi) updates[fields.bmi] = bmi
  }
  return updates
}

/** Derives profile values from the answers of the user. The result is empty when the profile is up to date. */
export const deriveProfileValues = async (user: User): Promise<Partial<User>> => {
  const bodyQuestion = await Questionnaire.findOne({ title: { $regex: "height" } })
  return bodyQuestion ? collectMissingBmi(user, String(bodyQuestion._id)) : {}
}
