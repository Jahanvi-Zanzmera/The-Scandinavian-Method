import { AnswerMap, BmiData, ReportMap } from "../interfaces/user.interface"

export const CHECKPOINT_DAYS = [30, 60, 90] as const
export type CheckpointDays = typeof CHECKPOINT_DAYS[number]

/** Names of the user fields that store one assessment. */
export interface AssessmentFields {
  answers: "questionnaireAnswers" | `questionnaireAnswersAfter${CheckpointDays}Days`
  report: "reportBlock" | `reportBlockAfter${CheckpointDays}Days`
  bmi: "bmiData" | `bmiAfter${CheckpointDays}Data`
}

export type AssessmentRecords =
  { [field in AssessmentFields["answers"]]?: AnswerMap } &
  { [field in AssessmentFields["report"]]?: ReportMap } &
  { [field in AssessmentFields["bmi"]]?: BmiData }

/** The first assessment, before the program starts. */
export const BASELINE: AssessmentFields = { answers: "questionnaireAnswers", report: "reportBlock", bmi: "bmiData" }

const checkpointFields = (days: CheckpointDays): AssessmentFields => ({
  answers: `questionnaireAnswersAfter${days}Days`,
  report: `reportBlockAfter${days}Days`,
  bmi: `bmiAfter${days}Data`
})

export const ALL_ASSESSMENTS: AssessmentFields[] = [BASELINE, ...CHECKPOINT_DAYS.map(checkpointFields)]

/** Returns the storage fields of a progress assessment, or null for an unknown period. */
export const findCheckpoint = (days: number): AssessmentFields | null => {
  const checkpoint = CHECKPOINT_DAYS.find((value) => value === days)
  return checkpoint ? checkpointFields(checkpoint) : null
}

const mixedFields = (names: string[]) => Object.fromEntries(names.map((name) => [name, {}]))

/** Schema fields of the user model. */
export const ASSESSMENT_SCHEMA = {
  ...Object.fromEntries(ALL_ASSESSMENTS.map(({ bmi }) => [bmi, { type: Object }])),
  ...mixedFields(ALL_ASSESSMENTS.flatMap(({ answers, report }) => [answers, report]))
}

/** Raw answers never leave the API. */
export const PRIVATE_ASSESSMENT_FIELDS: string[] = ALL_ASSESSMENTS.map(({ answers }) => answers)
