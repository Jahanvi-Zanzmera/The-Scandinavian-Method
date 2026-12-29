import { badRequest } from "../exceptions/HttpException"
import StatsService from "../services/stats.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { optionalNumber } from "../utils/validation"

const getUserInfo = asyncHandler(async (_req, res) => {
  const [totalUserCount, totalPaidUserCount] = await Promise.all([StatsService.countUsers(), StatsService.listPaidUserIds()])
  sendSuccess(res, { totalUserCount, totalPaidUserCount }, "Record Fetched")
})

const getRevenueInfo = asyncHandler(async (req, res) => {
  const startTime = optionalNumber(req.query, "startTime")
  const endTime = optionalNumber(req.query, "endTime")
  if (startTime === undefined || endTime === undefined) throw badRequest("startTime and endTime are required")
  sendSuccess(res, await StatsService.sumPayouts(startTime, endTime), "Fetched")
})

export default { getUserInfo, getRevenueInfo }
