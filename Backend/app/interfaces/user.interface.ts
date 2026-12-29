import mongoose from "mongoose"

export type Role = "admin" | "patient"

export interface BmiData {
  unit: string
  height: string | number
  weight: string | number
  BMI: number
  category: string
  text?: string
}

export interface ReportEntry {
  title: string
  text: string
  image?: string[]
}

export interface StoredAnswer {
  questionnaire: Record<string, unknown>
  answer: string
  image: string | string[]
}

export type AnswerMap = Record<string, StoredAnswer>
export type ReportMap = Record<string, ReportEntry>

export interface User {
  email: string
  password?: string
  firstName: string
  lastName: string
  age?: number
  role?: Role
  method?: string
  google?: { id?: string }
  facebook?: { id?: string }
  isActive?: boolean
  isDeleted?: boolean
  isVerified?: boolean
  isPaid?: boolean
  exerciseStartDate?: Date
  stripeCustomerId?: string
  loginSecure?: string
  loginSecureExpires?: Date
  resetPasswordToken?: string
  resetPasswordExpires?: Date
  bmiData?: BmiData
  bmiAfter30Data?: BmiData
  bmiAfter60Data?: BmiData
  bmiAfter90Data?: BmiData
  questionnaireAnswers?: AnswerMap
  questionnaireAnswersAfter30Days?: AnswerMap
  questionnaireAnswersAfter60Days?: AnswerMap
  questionnaireAnswersAfter90Days?: AnswerMap
  reportBlock?: ReportMap
  reportBlockAfter30Days?: ReportMap
  reportBlockAfter60Days?: ReportMap
  reportBlockAfter90Days?: ReportMap
}

export interface UserDocument extends User, mongoose.Document {
  id?: string
  createdAt: Date
  updatedAt: Date
  comparePassword: (password: string) => Promise<boolean>
}
