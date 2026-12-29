import mongoose from "mongoose"

export const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const
export type Weekday = typeof WEEKDAYS[number]

export type ProgramCategory = "general" | "postural"

/** An exercise as copied into a program, with the patient's progress. */
export interface ProgramExercise {
  _id: unknown
  title: string
  description?: string
  video?: string
  exerciseParentName?: string
  isComplete?: boolean
}

export type ProgramDays = Partial<Record<Weekday, ProgramExercise[]>>

export interface ProgramWeek {
  _id?: unknown
  week: number
  days: ProgramDays
}

export interface Program {
  userId: string
  templates: ProgramWeek[]
}

export interface ProgramDocument extends Program, mongoose.Document {}

export interface DaySummary {
  day: string
  dayCompleted: boolean
  exercise: ProgramExercise[]
}

export interface WeekSummary {
  _id?: unknown
  week: number
  weekCompleted: boolean
  Exercises: DaySummary[]
}
