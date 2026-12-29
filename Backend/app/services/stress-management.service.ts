import { orNotFound } from "../exceptions/HttpException"
import { paginate } from "../models/paginate"
import StressManagementDetail from "../models/stress-management-detail.model"
import StressManagement from "../models/stress-management.model"
import { PageOptions } from "../utils/search"

type SearchPipeline = Parameters<typeof paginate>[1]

export interface DetailInput {
  title?: string
  description?: string
  video?: string | null
  image?: string | null
}

const listCategories = async () => await StressManagement.find({})

const getCategory = async (id: string) => orNotFound(await StressManagement.findById(id))

const createCategory = async (categoryName: string) => await StressManagement.create({ categoryName })

/** Details keep a copy of the category name, so both are updated. */
const renameCategory = async (id: string, categoryName: string) => {
  const category = orNotFound(await StressManagement.findByIdAndUpdate(id, { categoryName }, { new: true }))
  await StressManagementDetail.updateMany({ categoryId: id }, { categoryName })
  return category
}

const deleteCategory = async (id: string) => await StressManagement.findByIdAndDelete(id)

const getDetail = async (id: string) => orNotFound(await StressManagementDetail.findById(id))

const searchDetails = async (pipeline: SearchPipeline, options: PageOptions) =>
  await paginate(StressManagementDetail, pipeline, options)

const createDetail = async (categoryId: string, input: DetailInput) => {
  const { categoryName } = await getCategory(categoryId)
  return await StressManagementDetail.create({ ...input, categoryId, categoryName })
}

const updateDetail = async (detailId: string, categoryId: string, input: DetailInput, categoryName?: string) => {
  if (categoryName) await renameCategory(categoryId, categoryName)
  const update = { ...input, ...(categoryName ? { categoryId, categoryName } : {}) }
  return orNotFound(await StressManagementDetail.findByIdAndUpdate(detailId, update, { new: true }))
}

const deleteDetail = async (id: string) => await StressManagementDetail.findByIdAndDelete(id)

export default {
  listCategories,
  getCategory,
  createCategory,
  renameCategory,
  deleteCategory,
  getDetail,
  searchDetails,
  createDetail,
  updateDetail,
  deleteDetail
}
