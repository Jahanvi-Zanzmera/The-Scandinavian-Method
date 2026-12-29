import mongoose from "mongoose"

import { CategoryDocument, ChildCategoryDocument } from "../interfaces/taxonomy.interface"

const name = { type: String, unique: true, required: true }
const parent = (ref: string) => ({ type: mongoose.Schema.Types.ObjectId, ref, required: true })

const categorySchema = new mongoose.Schema({ name, subCategories: { type: Array } }, { timestamps: true })
const subCategorySchema = new mongoose.Schema({ name, parentId: parent("Category"), microCategories: { type: Array } }, { timestamps: true })
const microCategorySchema = new mongoose.Schema({ name, parentId: parent("SubCategory") }, { timestamps: true })

export const Category = mongoose.model<CategoryDocument>("Category", categorySchema)
export const SubCategory = mongoose.model<ChildCategoryDocument>("SubCategory", subCategorySchema)
export const MicroCategory = mongoose.model<ChildCategoryDocument>("MicroCategory", microCategorySchema)
