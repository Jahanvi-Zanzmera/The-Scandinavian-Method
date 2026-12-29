import mongoose from "mongoose"

import { AssessmentRecords } from "../domain/assessment-fields"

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

export interface User extends AssessmentRecords {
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
}

export interface UserDocument extends User, mongoose.Document {
  id?: string
  createdAt: Date
  updatedAt: Date
  comparePassword: (password: string) => Promise<boolean>
}
