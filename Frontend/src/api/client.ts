import axios, { AxiosError } from "axios"
import { toast } from "react-toastify"

import { SERVER } from "@/libs/constants"

const DEFAULT_ERROR = "Please try again later!"

export interface ApiResponse<T> {
  status: boolean
  message: string
  data: T
}

export interface PagedResponse<T> extends ApiResponse<T[]> {
  totalPages: number
  totalQuestions: number
}

interface RequestOptions {
  token?: string
  data?: unknown
  params?: Record<string, string | number | undefined>
}

/** Missing records and server faults stay silent, because the page shows its own empty state. */
const showError = (error: AxiosError<{ message?: string }>) => {
  const { response } = error
  if (!response) return toast.error(DEFAULT_ERROR)
  if (response.status === 404 || response.status >= 500) return
  toast.error(response.data?.message ?? DEFAULT_ERROR)
}

/** Sends a request and returns the body, or undefined after the error was shown to the user. */
export const send = async <T>(method: "get" | "post" | "put" | "delete", path: string, options: RequestOptions = {}): Promise<T | undefined> => {
  const { token, data, params } = options
  try {
    const response = await axios.request<T>({
      url: SERVER + path,
      method,
      data,
      params,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined
    })
    return response.data
  } catch (error) {
    showError(error as AxiosError<{ message?: string }>)
    return undefined
  }
}

const withEnvelope = (method: "get" | "post" | "put" | "delete") =>
  <T>(path: string, options?: RequestOptions) => send<ApiResponse<T>>(method, path, options)

export const get = withEnvelope("get")
export const post = withEnvelope("post")
export const put = withEnvelope("put")
export const remove = withEnvelope("delete")

export interface SearchParams extends Record<string, string | number | undefined> {
  pageNo: number
  perPage: number
  searchString?: string
  sortField?: string
}

export const search = <T>(path: string, params: SearchParams, token: string) =>
  send<PagedResponse<T>>("get", path, { params: { sortOrder: "asc", ...params }, token })
