import mongoose from "mongoose"

export interface ExerciseTag {
  _id: mongoose.Types.ObjectId
  title: string
}

export interface ExerciseDocument extends mongoose.Document {
  title: string
  tags: ExerciseTag[]
}
