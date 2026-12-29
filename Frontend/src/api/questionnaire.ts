import { get, post, put, remove, search, SearchParams } from "@/api/client"
import { AdminQuestionInterface, QuestionInterface, TitleInterface } from "@/libs/interfaces"

/** Without a next question, the assessment is complete. */
interface AnswerResult {
  nextQuestion?: QuestionInterface
}

const toFormData = (fields: Record<string, string>): FormData => {
  const data = new FormData()
  Object.entries(fields).forEach(([name, value]) => data.append(name, value))
  return data
}

// Patients

export const getFirstQuestion = (token: string) => get<QuestionInterface>("/questionnaire/retrieveFirstQuestion", { token })

export const submitAnswer = (questionId: string, answer: string, token: string) =>
  post<AnswerResult | undefined>(`/questionnaire/answer/${questionId}`, { data: toFormData({ answer }), token })

export const startProgressAssessment = (days: string, token: string) =>
  post<AnswerResult | undefined>("/questionnaire/answer", { data: toFormData({ days }), token })

export const submitProgressAnswer = (days: string, questionId: string, answer: string, token: string) =>
  post<AnswerResult | undefined>("/questionnaire/answer", { data: toFormData({ days, questionId, answer }), token })

// Admins

export const listQuestionTitles = (token: string) => get<TitleInterface[]>("/questionnaire/listAllQuestionnaires", { token })

export const searchQuestions = (params: SearchParams & { categoryType?: string }, token: string) =>
  search<AdminQuestionInterface>("/questionnaire/searchQuestionnaires", params, token)

export const getQuestion = (id: string, token: string) =>
  get<AdminQuestionInterface>(`/questionnaire/retrieveQuestionnaire/${id}`, { token })

export const createQuestion = (data: FormData, token: string) =>
  put<AdminQuestionInterface>("/questionnaire/createQuestionnaire", { data, token })

export const updateQuestion = (id: string, data: FormData, token: string) =>
  post<AdminQuestionInterface>(`/questionnaire/updateQuestionnaire/${id}`, { data, token })

export const deleteQuestion = (id: string, token: string) => remove<void>(`/questionnaire/deleteQuestionnaire/${id}`, { token })
