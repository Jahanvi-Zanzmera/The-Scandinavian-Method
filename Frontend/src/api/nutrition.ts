import { get, post, put, remove, search, SearchParams } from "@/api/client"
import { CategoryInterface, MealInterface } from "@/libs/interfaces"

export const listMealCategories = (token: string) => get<CategoryInterface[]>("/nutritionExample", { token })

export const addMealCategory = (categoryName: string, token: string) =>
  post<CategoryInterface>("/nutritionExample", { data: { categoryName }, token })

export const searchMeals = (params: SearchParams & { categoryId?: string }, token: string) =>
  search<MealInterface>("/nutritionExample/searchMeals/all", params, token)

export const addMeal = (categoryId: string, data: FormData, token: string) =>
  post<MealInterface>(`/nutritionExample/${categoryId}/meal`, { data, token })

export const updateMeal = (categoryId: string, mealId: string, data: FormData, token: string) =>
  put<MealInterface>(`/nutritionExample/${categoryId}/meal/${mealId}`, { data, token })

export const deleteMeal = (categoryId: string, mealId: string, token: string) =>
  remove<void>(`/nutritionExample/${categoryId}/meal/${mealId}`, { token })
