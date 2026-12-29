import mongoose from "mongoose"
import aggregatePaginate from "mongoose-aggregate-paginate-v2"

import { StressManagementDetailDocument } from "../interfaces/stress-management-detail.interface"

const stressManagementSchema = new mongoose.Schema(
  {
    categoryId: {
      type: String,
      required: true
    },
    categoryName: {
      type: String,
      required: true
    },
    title: {
      type: String,
    },
    video: String,
    image: String,
    description: String,
  }
)

stressManagementSchema.plugin(aggregatePaginate)

stressManagementSchema.index({
  categoryName: "text",
  description: "text",
  title: "text"
})

export default mongoose.model<StressManagementDetailDocument>("StressManagementDetail", stressManagementSchema)
