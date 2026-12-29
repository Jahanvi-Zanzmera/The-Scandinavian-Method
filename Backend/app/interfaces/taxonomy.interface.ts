import mongoose from "mongoose"

export interface CategoryDocument extends mongoose.Document {
  name: string
  createdAt: Date
  updatedAt: Date
}

/** Sub-categories point to a category, micro-categories to a sub-category. */
export interface ChildCategoryDocument extends CategoryDocument {
  parentId: mongoose.Types.ObjectId
}
