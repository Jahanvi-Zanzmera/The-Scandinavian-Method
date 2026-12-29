import { Request } from "express"
import { PipelineStage } from "mongoose"

import { badRequest } from "../exceptions/HttpException"

import { optionalNumber, optionalString } from "./validation"

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 100
const FIELD_NAME = /^[A-Za-z_][\w.]*$/

export interface PageOptions {
  page: number
  limit: number
}

export interface PageResult<T = unknown> {
  docs: T[]
  totalPages: number
  totalDocs: number
}

export const readPageOptions = (query: Request["query"], names = { page: "pageNo", limit: "perPage" }): PageOptions => ({
  page: Math.max(1, Math.trunc(optionalNumber(query, names.page) || 1)),
  limit: Math.min(MAX_PAGE_SIZE, Math.max(1, Math.trunc(optionalNumber(query, names.limit) || DEFAULT_PAGE_SIZE)))
})

/** Builds the shared search pipeline: filter, optional text search, projection and sorting. */
export const buildSearchPipeline = (
  query: Request["query"],
  filters: Record<string, unknown>,
  fields?: readonly string[]
): PipelineStage[] => {
  const searchString = optionalString(query, "searchString")?.trim()
  const sortField = optionalString(query, "sortField")
  if (sortField && !FIELD_NAME.test(sortField)) throw badRequest("sortField is invalid")

  const definedFilters = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== undefined))
  const pipeline: PipelineStage[] = [
    { $match: { ...(searchString ? { $text: { $search: searchString } } : {}), ...definedFilters } }
  ]
  if (fields) pipeline.push({ $project: Object.fromEntries(fields.map((field) => [field, 1])) })
  if (sortField) pipeline.push({ $sort: { [sortField]: (optionalString(query, "sortOrder") ?? "asc") === "asc" ? 1 : -1 } })
  return pipeline
}
