import mongoose from "mongoose"

import { StressManagementDocument } from "../interfaces/stress-management.interface"

const stressManagementSchema = new mongoose.Schema(
    {
        categoryName: {
            type: String,
            required: true,
            unique: true,
        },
        title: {
          type: String
        }
    }
)

export default mongoose.model<StressManagementDocument>("StressManagement", stressManagementSchema)
