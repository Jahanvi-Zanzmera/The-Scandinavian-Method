import { Request } from "express"

import { TaxonomyInput, TaxonomyService } from "../services/taxonomy.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { readPageOptions } from "../utils/search"
import { pickStrings, requireObjectId } from "../utils/validation"

const readInput = (req: Request): TaxonomyInput => {
  const input = pickStrings(req.body, ["name", "parentId"])
  if (input.parentId) requireObjectId(input.parentId, "parentId")
  return input
}

/** Categories, sub-categories and micro-categories share the same endpoints. */
export const createTaxonomyController = (service: TaxonomyService) => ({
  create: asyncHandler(async (req, res) => {
    sendSuccess(res, await service.create(readInput(req)), `${service.label} Record Created`)
  }),

  retrieve: asyncHandler(async (req, res) => {
    sendSuccess(res, await service.retrieve(requireObjectId(req.params.id)), `${service.label} Record Fetched`)
  }),

  list: asyncHandler(async (req, res) => {
    const { docs, totalPages } = await service.list(readPageOptions(req.query))
    sendSuccess(res, docs, undefined, { totalPages })
  }),

  update: asyncHandler(async (req, res) => {
    sendSuccess(res, await service.update(requireObjectId(req.params.id), readInput(req)), `${service.label} Record Updated`)
  }),

  remove: asyncHandler(async (req, res) => {
    sendSuccess(res, await service.remove(requireObjectId(req.params.id)), `${service.label} Record Deleted`)
  })
})
