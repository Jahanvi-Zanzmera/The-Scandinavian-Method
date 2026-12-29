import { omitBy } from "lodash"

import { badRequest } from "../exceptions/HttpException"
import NutritionExampleService, { MealInput } from "../services/nutrition-example.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { buildSearchPipeline, readPageOptions } from "../utils/search"
import { readMediaUpdate, uploadIfPresent } from "../utils/upload"
import { optionalNumber, optionalString, pickStrings, requireObjectId, requireString } from "../utils/validation"

const MEAL_FIELDS = ["title", "ingredients", "recipe", "nutrition", "mealType"] as const
const REQUIRED_MEAL_FIELDS = ["title", "ingredients", "recipe", "nutrition"] as const
const isUndefined = (value: unknown) => value === undefined

const readMeal = (body: Record<string, unknown>): MealInput =>
  omitBy({ ...pickStrings(body, MEAL_FIELDS), meal: optionalNumber(body, "meal") }, isUndefined)

const listCategories = asyncHandler(async (_req, res) => {
  sendSuccess(res, await NutritionExampleService.listCategories(), "Nutrition example Record Fetched")
})

const getCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, await NutritionExampleService.getCategory(requireObjectId(req.params.id)), "Nutrition example Record Fetched")
})

const createCategory = asyncHandler(async (req, res) => {
  const categoryName = requireString(req.body, "categoryName")
  sendSuccess(res, await NutritionExampleService.createCategory(categoryName), "Nutrition example Record Created")
})

const updateCategory = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.id)
  const category = await NutritionExampleService.renameCategory(id, requireString(req.body, "categoryName"))
  sendSuccess(res, category, "Nutrition Example Record Updated")
})

const deleteCategory = asyncHandler(async (req, res) => {
  sendSuccess(res, await NutritionExampleService.deleteCategory(requireObjectId(req.params.id)), "Nutrition Example Record Deleted")
})

const getMeal = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.mealId, "mealId")
  sendSuccess(res, await NutritionExampleService.getMeal(id), "Nutrition example Record Meal Fetched")
})

const searchMeals = asyncHandler(async (req, res) => {
  const pipeline = buildSearchPipeline(req.query, {
    categoryId: optionalString(req.query, "categoryId"),
    dietType: optionalString(req.query, "dietType"),
    meal: optionalNumber(req.query, "mealType")
  })
  const { docs, totalPages, totalDocs } = await NutritionExampleService.searchMeals(pipeline, readPageOptions(req.query))
  sendSuccess(res, docs, "Meal Records retrieved", { totalPages, totalQuestions: totalDocs })
})

const createMeal = asyncHandler(async (req, res) => {
  const categoryId = requireObjectId(req.params.id)
  for (const field of REQUIRED_MEAL_FIELDS) requireString(req.body, field)
  const meal = readMeal(req.body)
  if (meal.meal === undefined) throw badRequest("'meal' has to be a numeric value")

  const image = await uploadIfPresent(req, "image", "image")
  const created = await NutritionExampleService.createMeal(categoryId, { ...meal, ...(image ? { image } : {}) })
  sendSuccess(res, created, "Nutrition Example Meal Record Created")
})

const updateMeal = asyncHandler(async (req, res) => {
  const categoryId = requireObjectId(req.params.id)
  const mealId = requireObjectId(req.params.mealId, "mealId")
  const input = omitBy({ ...readMeal(req.body), image: await readMediaUpdate(req, "image", "image") }, isUndefined)
  const meal = await NutritionExampleService.updateMeal(mealId, categoryId, input, optionalString(req.body, "categoryName"))
  sendSuccess(res, meal, "Nutrition Example Meal Record Updated")
})

const deleteMeal = asyncHandler(async (req, res) => {
  const id = requireObjectId(req.params.mealId, "mealId")
  sendSuccess(res, await NutritionExampleService.deleteMeal(id), "Nutrition Example Meal Record deleted")
})

export default {
  listCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  getMeal,
  searchMeals,
  createMeal,
  updateMeal,
  deleteMeal
}
