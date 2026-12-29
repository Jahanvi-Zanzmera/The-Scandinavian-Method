import mongoose from "mongoose"

/** One answer branch of a question, configured by an admin. */
export interface QueryBlock {
  selectedOption?: string
  nextQuestion?: string
  reportBlock?: string
  [setting: string]: unknown
}

export interface Questionnaire {
  sectionName: string
  questionNumber: number
  questionType: string
  title: string
  description: string
  options: string[]
  imageRequired: boolean
  queryBlock: QueryBlock[]
  imageUrl: string[]
  previousQuestion: string
  selectedExercise: string
}

export interface QuestionnaireDocument extends Questionnaire, mongoose.Document {
  createdAt: Date
  updatedAt: Date
}

/** What a patient may see. The branching rules stay on the server. */
export type PatientQuestion = Pick<Questionnaire, "sectionName" | "questionNumber" | "questionType" | "title" | "description" | "options" | "imageUrl"> & { _id: unknown }

export interface AnswerInput {
  answer: string
  image?: string
}
