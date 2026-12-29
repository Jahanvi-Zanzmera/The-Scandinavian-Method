import mongoose from "mongoose"

import HttpException, { orNotFound } from "../exceptions/HttpException"
import { InformationDocument } from "../interfaces/information.interface"
import { ExerciseInformation, NutritionInformation } from "../models/information.model"

const CONFLICT = 409

/** Each information type is one page, so there is at most one record per collection. */
const createInformationService = (model: mongoose.Model<InformationDocument>, label: string) => ({
  label,

  retrieve: async () => (await model.findOne({})) ?? {},

  create: async (information: string) => {
    if (await model.exists({})) throw new HttpException(CONFLICT, `${label} already exists`)
    return await model.create({ information })
  },

  update: async (id: string, information: string) =>
    orNotFound(await model.findByIdAndUpdate(id, { information }, { new: true })),

  remove: async (id: string) => await model.findByIdAndDelete(id)
})

export type InformationService = ReturnType<typeof createInformationService>

export const nutritionInformationService = createInformationService(NutritionInformation, "Nutrition Information")
export const exerciseInformationService = createInformationService(ExerciseInformation, "Exercise Information")
