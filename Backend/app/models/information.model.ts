import mongoose from "mongoose"

import { InformationDocument } from "../interfaces/information.interface"

const createInformationModel = (name: string) =>
  mongoose.model<InformationDocument>(name, new mongoose.Schema({ information: { type: String } }))

export const NutritionInformation = createInformationModel("NutritionInformation")
export const ExerciseInformation = createInformationModel("exerciseInformation")
