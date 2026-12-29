import mongoose from "mongoose"

export interface ExerciseListItem {
  title: string
  description?: string
  day: unknown[]
  tag: unknown[]
  tagId: unknown[]
  exerciseParentId: string
  exerciseParentName: string
  video?: string | null
}

export interface ExerciseListDocument extends ExerciseListItem, mongoose.Document {}
