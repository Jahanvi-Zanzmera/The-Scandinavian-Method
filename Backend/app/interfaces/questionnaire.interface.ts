import mongoose from "mongoose"

import { QuestionBranch } from "../domain/question-branch"

export interface Questionnaire {
  sectionName: string
  questionNumber: number
  questionType: string
  title: string
  description: string
  options: string[]
  imageRequired: boolean
  queryBlock: QuestionBranch[]
  imageUrl: string[]
  previousQuestion: string
  selectedExercise: string
}

export interface QuestionnaireDocument extends Questionnaire, mongoose.Document {
  createdAt: Date
  updatedAt: Date
}

/** What a patient may see. The configuration of the question stays on the server. */
export type PatientQuestion = Pick<Questionnaire, "sectionName" | "questionNumber" | "questionType" | "title" | "description" | "options" | "imageUrl"> & { _id: unknown }

export interface AnswerInput {
  answer: string
  image?: string
}
