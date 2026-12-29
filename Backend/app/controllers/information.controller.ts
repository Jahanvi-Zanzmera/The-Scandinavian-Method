import { InformationService } from "../services/information.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { requireObjectId, requireString } from "../utils/validation"

/** The nutrition and exercise information pages share the same endpoints. */
export const createInformationController = (service: InformationService) => ({
  retrieve: asyncHandler(async (_req, res) => {
    sendSuccess(res, await service.retrieve(), `${service.label} Record Fetched`)
  }),

  create: asyncHandler(async (req, res) => {
    sendSuccess(res, await service.create(requireString(req.body, "information")), `${service.label} Record Created`)
  }),

  update: asyncHandler(async (req, res) => {
    const id = requireObjectId(req.params.id)
    sendSuccess(res, await service.update(id, requireString(req.body, "information")), `${service.label} Record Updated`)
  }),

  remove: asyncHandler(async (req, res) => {
    sendSuccess(res, await service.remove(requireObjectId(req.params.id)), `${service.label} Record Deleted`)
  })
})
