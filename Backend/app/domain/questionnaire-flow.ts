import logging from "../configurations/logging"
import { badRequest, orNotFound } from "../exceptions/HttpException"
import { AnswerInput, QuestionnaireDocument } from "../interfaces/questionnaire.interface"
import { ReportEntry, ReportMap } from "../interfaces/user.interface"
import Questionnaire from "../models/questionnaire.model"
import User from "../models/user.model"

import { isCheckpointReached } from "./assessment"
import { AssessmentFields, BASELINE, findCheckpoint } from "./assessment-fields"
import { generateProgramsForUser } from "./program-generation"

const NAMESPACE = "Questionnaire flow"

const findNextByNumber = async (questionNumber: number): Promise<QuestionnaireDocument | null> => {
  const [next] = await Questionnaire.find({ questionNumber: { $gt: questionNumber } }).sort({ questionNumber: 1 }).limit(1)
  return next ?? null
}

/** Every assessment starts with the oldest question. */
export const getFirstQuestion = async (): Promise<QuestionnaireDocument> => {
  const [first] = await Questionnaire.find({}).sort({ createdAt: 1 }).limit(1)
  return orNotFound(first)
}

/** Stores an answer with its report entry and returns the next question, or null at the end. */
const recordAnswer = async (userId: string, questionId: string, input: AnswerInput, fields: AssessmentFields) => {
  const question = orNotFound(await Questionnaire.findOne({ _id: questionId }), "Question not found")
  const snapshot = question.toObject()
  const { queryBlock = [] } = question

  const branch = queryBlock.find(({ selectedOption }) => selectedOption?.toLowerCase() === input.answer.toLowerCase())
  if (queryBlock.length > 0 && !branch) throw badRequest("This answer is not one of the available options.")

  const changes: Record<string, unknown> = {
    [`${fields.answers}.${questionId}`]: { questionnaire: snapshot, answer: input.answer, image: input.image ?? "" }
  }
  if (branch?.reportBlock) {
    const entry: ReportEntry = { title: question.sectionName, text: branch.reportBlock, image: question.imageUrl }
    changes[`${fields.report}.${questionId}`] = entry
  }
  await User.findByIdAndUpdate(userId, { $set: changes })

  return async () => branch?.nextQuestion
    ? await Questionnaire.findOne({ _id: branch.nextQuestion })
    : await findNextByNumber(question.questionNumber)
}

export const submitBaselineAnswer = async (userId: string, questionId: string, input: AnswerInput) => {
  const findNext = await recordAnswer(userId, questionId, input, BASELINE)
  try {
    await generateProgramsForUser(userId)
  } catch (error) {
    // The answer is already stored, so a program problem must not stop the questionnaire
    logging.error(NAMESPACE, `Program generation failed: ${String(error)}`)
  }
  return await findNext()
}

/** Without a question id this opens the assessment and returns its first question. */
export const submitProgressAnswer = async (userId: string, days: number, questionId: string | undefined, input: AnswerInput) => {
  const fields = findCheckpoint(days)
  if (!fields) throw badRequest("Kindly provide a valid number of days.")

  const user = await User.findById(userId)
  if (!isCheckpointReached(user?.exerciseStartDate, days)) {
    throw badRequest("Sorry, we were unable to start this process. Please try again later or contact our support team for assistance.")
  }
  if (user?.[fields.bmi]) throw badRequest("Oops! It appears you've already completed this process.")

  if (!questionId) return await findNextByNumber(0)
  const findNext = await recordAnswer(userId, questionId, input, fields)
  return await findNext()
}

export const selectReport = (user: { [K in AssessmentFields["report"]]?: ReportMap }, days: number): ReportMap | undefined =>
  user[(findCheckpoint(days) ?? BASELINE).report]

export const groupReportBySection = (report: ReportMap | undefined): Record<string, ReportEntry[]> | null => {
  const entries = Object.values(report ?? {})
  if (entries.length === 0) return null
  return entries.reduce<Record<string, ReportEntry[]>>((sections, entry) => {
    sections[entry.title] = [...(sections[entry.title] ?? []), entry]
    return sections
  }, {})
}
