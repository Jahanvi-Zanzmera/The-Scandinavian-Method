import { Request, Response } from "express"
import { omitBy } from "lodash"

import { getFirstQuestion, selectReport, submitBaselineAnswer, submitProgressAnswer } from "../domain/questionnaire-flow"
import { badRequest } from "../exceptions/HttpException"
import { AnswerInput, PatientQuestion, QuestionnaireDocument } from "../interfaces/questionnaire.interface"
import { currentUser } from "../middleware/auth.middleware"
import QuestionnaireService, { QuestionnaireInput } from "../services/questionnaire.service"
import UserService from "../services/user.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { buildSearchPipeline, readPageOptions } from "../utils/search"
import { QUESTIONNAIRE_IMAGES, uploadAllImages, uploadIfPresent } from "../utils/upload"
import { optionalJsonArray, optionalNumber, optionalString, pickStrings, requireObjectId } from "../utils/validation"

const SEARCH_FIELDS = ["sectionName", "questionNumber", "questionType", "title", "options", "imageRequired", "imageUrl", "previousQuestion", "selectedExercise"]
const TEXT_FIELDS = ["sectionName", "questionType", "title", "previousQuestion", "selectedExercise"] as const

const toPatientQuestion = (question: QuestionnaireDocument): PatientQuestion => {
  const { _id, sectionName, questionNumber, questionType, title, description, options, imageUrl } = question
  return { _id, sectionName, questionNumber, questionType, title, description, options, imageUrl }
}

const readQuestionnaire = async (req: Request): Promise<QuestionnaireInput> => {
  const images = await uploadAllImages(req, QUESTIONNAIRE_IMAGES)
  const input = {
    ...pickStrings(req.body, TEXT_FIELDS),
    // An empty description is valid: it clears the text
    description: typeof req.body.description === "string" ? req.body.description : undefined,
    options: optionalJsonArray(req.body, "options"),
    queryBlock: optionalJsonArray(req.body, "queryBlock"),
    imageRequired: optionalString(req.body, "imageRequired"),
    imageUrl: images.length > 0 ? images : undefined
  }
  return omitBy(input, (value) => value === undefined)
}

const createQuestionnaire = asyncHandler(async (req, res) => {
  sendSuccess(res, await QuestionnaireService.create(await readQuestionnaire(req)), "Questionnaire Record Created")
})

const getQuestionnaire = asyncHandler(async (req, res) => {
  sendSuccess(res, await QuestionnaireService.retrieve(requireObjectId(req.params.id)), "Questionnaire Record Fetched")
})

const listQuestionnaires = asyncHandler(async (req, res) => {
  const { docs, totalPages } = await QuestionnaireService.search([{ $match: {} }], readPageOptions(req.query))
  sendSuccess(res, docs, undefined, { totalPages })
})

const listAllQuestionnaires = asyncHandler(async (_req, res) => {
  const questions = await QuestionnaireService.listTitles()
  sendSuccess(res, questions.map(({ _id, title }) => ({ _id, title })))
})

const searchQuestionnaires = asyncHandler(async (req, res) => {
  const filters = { sectionName: optionalString(req.query, "categoryType") }
  const pipeline = buildSearchPipeline(req.query, filters, SEARCH_FIELDS)
  const { docs, totalPages, totalDocs } = await QuestionnaireService.search(pipeline, readPageOptions(req.query))
  sendSuccess(res, docs, "Questionnaire Records retrieved", { totalPages, totalQuestions: totalDocs })
})

const updateQuestionnaire = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id)
  sendSuccess(res, await QuestionnaireService.update(id, await readQuestionnaire(req)), "Questionnaire Record Updated")
})

const deleteQuestionnaire = asyncHandler(async (req, res) => {
  sendSuccess(res, await QuestionnaireService.remove(requireObjectId(req.params.id)), "Questionnaire Record Deleted")
})

const retrieveFirstQuestion = asyncHandler(async (_req, res) => {
  sendSuccess(res, toPatientQuestion(await getFirstQuestion()), "Questionnaire Record Fetched")
})

const readAnswer = async (req: Request): Promise<AnswerInput> => {
  const answer = optionalString(req.body, "answer")?.trim() ?? ""
  if (!answer && !req.files?.image) throw badRequest("Kindly provide an answer.")
  return { answer, image: await uploadIfPresent(req, "image", "image") }
}

/** Without a next question the client moves on to the end of the assessment. */
const sendNextQuestion = (res: Response, next: QuestionnaireDocument | null) => {
  if (!next) return sendSuccess(res, undefined, "Success")
  return sendSuccess(res, { nextQuestion: toPatientQuestion(next) }, "Questionnaire Record Fetched")
}

const answerQuestion = asyncHandler(async (req, res) => {
  const questionId = requireObjectId(req.params.questionId, "questionId")
  sendNextQuestion(res, await submitBaselineAnswer(currentUser(req).id, questionId, await readAnswer(req)))
})

const answerProgressQuestion = asyncHandler(async (req, res) => {
  const rawQuestionId = optionalString(req.body, "questionId")
  const questionId = rawQuestionId && requireObjectId(rawQuestionId, "questionId")
  const answer = questionId ? await readAnswer(req) : { answer: "" }
  const days = optionalNumber(req.body, "days") ?? 0
  sendNextQuestion(res, await submitProgressAnswer(currentUser(req).id, days, questionId, answer))
})

const getReport = asyncHandler(async (req, res) => {
  const user = await UserService.findById(currentUser(req).id)
  const reports = Object.values(selectReport(user, optionalNumber(req.query, "days") ?? 0) ?? {})
  if (reports.length === 0) return sendSuccess(res, { reports: null, user }, "User has no report")
  return sendSuccess(res, { reports, user }, "User report block fetched")
})

export default {
  createQuestionnaire,
  getQuestionnaire,
  listQuestionnaires,
  listAllQuestionnaires,
  searchQuestionnaires,
  updateQuestionnaire,
  deleteQuestionnaire,
  retrieveFirstQuestion,
  answerQuestion,
  answerProgressQuestion,
  getReport
}
