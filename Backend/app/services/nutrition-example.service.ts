import { orNotFound } from "../exceptions/HttpException"
import { NutritionExampleMealDocument } from "../interfaces/nutrition-example-meal.interface"
import NutritionExampleMeal from "../models/nutrition-example-meal.model"
import NutritionExample from "../models/nutrition-examples.model"
import { paginate } from "../models/paginate"
import { PageOptions } from "../utils/search"

type SearchPipeline = Parameters<typeof paginate>[1]

export type MealInput = Partial<Pick<NutritionExampleMealDocument, "meal" | "title" | "ingredients" | "recipe" | "nutrition" | "mealType">> & {
  image?: string | null
}

const listCategories = async () => await NutritionExample.find({})

const getCategory = async (id: string) => orNotFound(await NutritionExample.findById(id))

const createCategory = async (categoryName: string) => await NutritionExample.create({ categoryName })

/** Meals keep a copy of the category name, so both are updated. */
const renameCategory = async (id: string, categoryName: string) => {
  const category = orNotFound(await NutritionExample.findByIdAndUpdate(id, { categoryName }, { new: true }))
  await NutritionExampleMeal.updateMany({ categoryId: id }, { categoryName })
  return category
}

const deleteCategory = async (id: string) => await NutritionExample.findByIdAndDelete(id)

const getMeal = async (id: string) => orNotFound(await NutritionExampleMeal.findById(id))

const searchMeals = async (pipeline: SearchPipeline, options: PageOptions) =>
  await paginate(NutritionExampleMeal, pipeline, options)

const createMeal = async (categoryId: string, input: MealInput) => {
  const { categoryName } = await getCategory(categoryId)
  return await NutritionExampleMeal.create({ ...input, categoryId, categoryName })
}

const updateMeal = async (mealId: string, categoryId: string, input: MealInput, categoryName?: string) => {
  if (categoryName) await renameCategory(categoryId, categoryName)
  const update = { ...input, categoryId, ...(categoryName ? { categoryName } : {}) }
  return orNotFound(await NutritionExampleMeal.findByIdAndUpdate(mealId, update, { new: true }))
}

const deleteMeal = async (id: string) => await NutritionExampleMeal.findByIdAndDelete(id)

export default {
  listCategories,
  getCategory,
  createCategory,
  renameCategory,
  deleteCategory,
  getMeal,
  searchMeals,
  createMeal,
  updateMeal,
  deleteMeal
}
