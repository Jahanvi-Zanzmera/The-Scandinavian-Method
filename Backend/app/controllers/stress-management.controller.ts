import { omitBy } from "lodash"

import StressManagementService from "../services/stress-management.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { buildSearchPipeline, readPageOptions } from "../utils/search"
import { readMediaUpdate, uploadIfPresent } from "../utils/upload"
import { optionalString, pickStrings, requireObjectId, requireString } from "../utils/validation"

const SEARCH_FIELDS = ["categoryName", "categoryId", "description", "video", "title", "image"]
const isUndefined = (value: unknown) => value === undefined

const listCategories = asyncHandler(async (_req, res) => {
  sendSuccess(res, await StressManagementService.listCategories())
})

const getCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, await StressManagementService.getCategory(requireObjectId(req.params.id)), "Stress management Record Fetched")
})

const createCategory = asyncHandler(async (req, res) => {
  const categoryName = requireString(req.body, "categoryName")
  sendSuccess(res, await StressManagementService.createCategory(categoryName), "Stress management Record Created")
})

const updateCategory = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id)
  const category = await StressManagementService.renameCategory(id, requireString(req.body, "categoryName"))
  sendSuccess(res, category, "Stress management Record Updated")
})

const deleteCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, await StressManagementService.deleteCategory(requireObjectId(req.params.id)), "Stress management Record Deleted")
})

const getDetail = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.detailId, "detailId")
  sendSuccess(res, await StressManagementService.getDetail(id), "Stress management detail Record")
})

const searchDetails = asyncHandler(async (req, res) => {
  const pipeline = buildSearchPipeline(req.query, { categoryId: optionalString(req.query, "categoryId") }, SEARCH_FIELDS)
  const { docs, totalPages, totalDocs } = await StressManagementService.searchDetails(pipeline, readPageOptions(req.query))
  sendSuccess(res, docs, "Stress management Records retrieved", { totalPages, totalQuestions: totalDocs })
})

const createDetail = asyncHandler(async (req, res) => {
  const categoryId = requireObjectId(req.params.id)
  requireString(req.body, "description")
  const input = {
    ...pickStrings(req.body, ["title", "description"]),
    video: await uploadIfPresent(req, "video", "video"),
    image: await uploadIfPresent(req, "image", "image")
  }
  const detail = await StressManagementService.createDetail(categoryId, omitBy(input, isUndefined))
  sendSuccess(res, detail, "Stress management detail Record Created")
})

const updateDetail = asyncHandler(async (req, res) => {
  const categoryId = requireObjectId(req.params.id)
  const detailId = requireObjectId(req.params.detailId, "detailId")
  const input = omitBy({
    ...pickStrings(req.body, ["title", "description"]),
    video: await readMediaUpdate(req, "video", "video"),
    image: await readMediaUpdate(req, "image", "image")
  }, isUndefined)
  const detail = await StressManagementService.updateDetail(detailId, categoryId, input, optionalString(req.body, "categoryName"))
  sendSuccess(res, detail, "Stress management detail Record Updated")
})

const deleteDetail = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.detailId, "detailId")
  sendSuccess(res, await StressManagementService.deleteDetail(id), "Stress management detail Record deleted")
})

export default {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getDetail,
  searchDetails,
  createDetail,
  updateDetail,
  deleteDetail
}
