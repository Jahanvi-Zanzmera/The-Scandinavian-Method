import { get, post, put, remove, search, SearchParams } from "@/api/client"
import { CategoryInterface, StressDetailInterface } from "@/libs/interfaces"

export const listStressCategories = (token: string) => get<CategoryInterface[]>("/stressManagement", { token })

export const addStressCategory = (categoryName: string, token: string) =>
  post<CategoryInterface>("/stressManagement", { data: { categoryName }, token })

export const updateStressCategory = (id: string, categoryName: string, token: string) =>
  put<CategoryInterface>(`/stressManagement/${id}`, { data: { categoryName }, token })

export const deleteStressCategory = (id: string, token: string) => remove<void>(`/stressManagement/${id}`, { token })

export const searchStress = (params: SearchParams & { categoryId?: string }, token: string) =>
  search<StressDetailInterface>("/stressManagement/search/all", params, token)

export const addStress = (categoryId: string, data: FormData, token: string) =>
  post<StressDetailInterface>(`/stressManagement/${categoryId}/detail`, { data, token })

export const updateStress = (categoryId: string, detailId: string, data: FormData, token: string) =>
  put<StressDetailInterface>(`/stressManagement/${categoryId}/detail/${detailId}`, { data, token })

export const deleteStress = (categoryId: string, detailId: string, token: string) =>
  remove<void>(`/stressManagement/${categoryId}/detail/${detailId}`, { token })
