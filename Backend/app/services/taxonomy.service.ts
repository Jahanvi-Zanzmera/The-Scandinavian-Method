import mongoose, { PipelineStage } from "mongoose"

import { orNotFound } from "../exceptions/HttpException"
import { CategoryDocument } from "../interfaces/taxonomy.interface"
import { Category, MicroCategory, SubCategory } from "../models/taxonomy.model"
import { PageOptions, PageResult } from "../utils/search"

interface ChildCollection {
  from: string
  as: string
}

export interface TaxonomyInput {
  name?: string
  parentId?: string
}

const createTaxonomyService = <T extends CategoryDocument>(model: mongoose.Model<T>, label: string, children?: ChildCollection) => ({
  label,

  create: async (input: TaxonomyInput) => await model.create(input),

  retrieve: async (id: string) => orNotFound(await model.findById(id)),

  list: async ({ page, limit }: PageOptions): Promise<PageResult> => {
    const pipeline: PipelineStage[] = [{ $project: { __v: 0 } }]
    if (children) {
      pipeline.push({
        $lookup: { ...children, localField: "_id", foreignField: "parentId", pipeline: [{ $project: { parentId: 0, __v: 0 } }] }
      })
    }
    const [docs, totalDocs] = await Promise.all([
      model.aggregate([...pipeline, { $skip: limit * (page - 1) }, { $limit: limit }]),
      model.countDocuments({})
    ])
    return { docs, totalDocs, totalPages: Math.max(1, Math.ceil(totalDocs / limit)) }
  },

  update: async (id: string, input: TaxonomyInput) =>
    orNotFound(await model.findByIdAndUpdate(id, input, { new: true, runValidators: true })),

  remove: async (id: string) => await model.findByIdAndDelete(id)
})

export type TaxonomyService = ReturnType<typeof createTaxonomyService>

export const categoryService = createTaxonomyService(Category, "Category", { from: "subcategories", as: "subCategories" })
export const subCategoryService = createTaxonomyService(SubCategory, "SubCategory", { from: "microcategories", as: "microCategories" })
export const microCategoryService = createTaxonomyService(MicroCategory, "MicroCategory")
