import { get, post, put, remove, search, SearchParams } from "@/api/client"
import {
  CombinedProgramInterface,
  ExerciseCategoryInterface,
  ExerciseCategoryTitle,
  ExerciseInterface,
  ExerciseStatusInterface,
  ProgramInterface
} from "@/libs/interfaces"

export const searchExercises = (params: SearchParams & { tagId?: string, exerciseType: ExerciseCategoryTitle }, token: string) =>
  search<ExerciseInterface>("/exercise/searchExerciseList", params, token)

export const listExerciseCategories = (token: string) => get<ExerciseCategoryInterface[]>("/exercise/listExercises", { token })

export const listExerciseTags = (categoryTitle: string, token: string) =>
  get<Array<{ _id: string, title: string }>>(`/exercise/retrieveExerciseByTitle/${encodeURIComponent(categoryTitle)}`, { token })

export const listExercisesByTag = (tagId: string, token: string) =>
  get<ExerciseInterface[]>(`/exercise/exerciseListByTagId/${tagId}`, { token })

export const listExerciseDays = (categoryId: string, token: string) =>
  get<string[]>(`/exercise/getExerciseListDays/${categoryId}`, { token })

export const createExercise = (data: FormData, token: string) => post<ExerciseInterface>("/exercise/exerciseList", { data, token })

export const updateExercise = (id: string, data: FormData, token: string) =>
  put<ExerciseInterface>(`/exercise/exerciseList/${id}`, { data, token })

export const deleteExercise = (id: string, token: string) => remove<void>(`/exercise/exerciseList/${id}`, { token })

export const addTag = (categoryId: string, title: string, token: string) =>
  post<void>(`/exercise/tag/${categoryId}`, { data: { title }, token })

export const updateTag = (categoryId: string, tagId: string, title: string, token: string) =>
  put<void>(`/exercise/tag/${categoryId}/details/${tagId}`, { data: { title }, token })

export const deleteTag = (categoryId: string, tagId: string, token: string) =>
  remove<void>(`/exercise/tag/${categoryId}/details/${tagId}`, { token })

export const getProgram = (category: ExerciseCategoryTitle, token: string) =>
  get<ProgramInterface>(`/program/${category.toLowerCase()}`, { token })

export const getCombinedProgram = (token: string) => get<CombinedProgramInterface>("/program", { token })

export const setExerciseStatus = (programId: string, category: ExerciseCategoryTitle, update: ExerciseStatusInterface, token: string) => {
  const { weekId, ...data } = update
  return put<void>(`/program/${programId}/status/${weekId}`, { data: { ...data, exerciseType: category }, token })
}
