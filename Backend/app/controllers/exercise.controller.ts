import { omitBy } from "lodash"

import { badRequest } from "../exceptions/HttpException"
import ExerciseService from "../services/exercise.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { buildSearchPipeline, readPageOptions } from "../utils/search"
import { readMediaUpdate } from "../utils/upload"
import { containsText, optionalJsonArray, optionalString, pickStrings, requireObjectId, requireString } from "../utils/validation"

const SEARCH_FIELDS = ["title", "description", "video", "day", "tag", "tagId", "exerciseParentId", "exerciseParentName"]
const isUndefined = (value: unknown) => value === undefined

const listCategories = asyncHandler(async (_req, res) => {
  sendSuccess(res, await ExerciseService.listCategories())
})

const getCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.getCategory(requireObjectId(req.params.id)), "Exercise Record Fetched")
})

const getTagsByTitle = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.getTagsByTitle(req.params.title), "Exercise Record Fetched")
})

const createCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.createCategory(requireString(req.body, "title")), "Exercise Record Created")
})

const updateCategory = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id)
  sendSuccess(res, await ExerciseService.updateCategory(id, requireString(req.body, "title")), "Exercise Record Updated")
})

const deleteCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.deleteCategory(requireObjectId(req.params.id)), "Exercise Record Deleted")
})

const addTag = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id)
  sendSuccess(res, await ExerciseService.addTag(id, requireString(req.body, "title")), "Exercise Record Updated")
})

const updateTag = asyncHandler(async (req, res) => {
  const tagId = requireObjectId(req.params.tagId, "tagId")
  sendSuccess(res, await ExerciseService.updateTag(tagId, requireString(req.body, "title")), "Exercise Record Updated")
})

const deleteTag = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id)
  sendSuccess(res, await ExerciseService.deleteTag(id, requireObjectId(req.params.tagId, "tagId")), "Exercise Record Updated")
})

const getExercise = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.getExercise(requireObjectId(req.params.id)), "Exercise item Record Fetched")
})

const listByTag = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.listByTag(req.params.tagId))
})

const listDays = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.listDays(req.params.exerciseParentId), "ExerciseList days fetched")
})

const search = asyncHandler(async (req, res) => {
  const exerciseType = optionalString(req.query, "exerciseType")
  const filters = {
    tagId: optionalString(req.query, "tagId"),
    day: optionalString(req.query, "day"),
    exerciseParentName: exerciseType && containsText(exerciseType)
  }
  const pipeline = buildSearchPipeline(req.query, filters, SEARCH_FIELDS)
  const { docs, totalPages, totalDocs } = await ExerciseService.search(pipeline, readPageOptions(req.query))
  sendSuccess(res, docs, "Exercise Records retrieved", { totalPages, totalQuestions: totalDocs })
})

const createExercise = asyncHandler(async (req, res) => {
  const categoryId = requireObjectId(req.body.exerciseCategoryId, "exerciseCategoryId")
  const tagId = optionalJsonArray(req.body, "tagId")
  if (!tagId?.length) throw badRequest("tagId is required")

  const input = {
    title: requireString(req.body, "title"),
    ...pickStrings(req.body, ["description"]),
    day: optionalJsonArray(req.body, "day"),
    video: await readMediaUpdate(req, "video", "video")
  }
  sendSuccess(res, await ExerciseService.createExercise(categoryId, tagId, omitBy(input, isUndefined)), "Exercise Record Created")
})

const updateExercise = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id)
  const tag = optionalJsonArray(req.body, "tag")
  const tagId = optionalJsonArray(req.body, "tagId")
  const input = {
    ...pickStrings(req.body, ["title", "description"]),
    tag: tag?.length ? tag : undefined,
    tagId: tagId?.length ? tagId : undefined,
    day: optionalJsonArray(req.body, "day"),
    video: await readMediaUpdate(req, "video", "video")
  }
  sendSuccess(res, await ExerciseService.updateExercise(id, omitBy(input, isUndefined)), "Exercise List Record Updated")
})

const deleteExercise = asyncHandler(async (req, res) => {
  sendSuccess(res, await ExerciseService.deleteExercise(requireObjectId(req.params.id)), "Exercise Record Deleted")
})

export default {
  listCategories,
  getCategory,
  getTagsByTitle,
  createCategory,
  updateCategory,
  deleteCategory,
  addTag,
  updateTag,
  deleteTag,
  getExercise,
  listByTag,
  listDays,
  search,
  createExercise,
  updateExercise,
  deleteExercise
}
