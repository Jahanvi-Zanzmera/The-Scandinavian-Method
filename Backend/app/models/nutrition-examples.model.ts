import mongoose from "mongoose"

import { NutritionExamplesDocument } from "../interfaces/nutrition-examples.interface"

const nutritionExamplesSchema = new mongoose.Schema(
    {
        categoryName: {
            type: String,
            required: true,
            unique: true,
        }
    }
)

export default mongoose.model<NutritionExamplesDocument>("NutritionExample", nutritionExamplesSchema)
