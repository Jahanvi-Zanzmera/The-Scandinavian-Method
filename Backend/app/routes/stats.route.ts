import express from "express"

import StatsController from "../controllers/stats.controller"
import { requireAdmin } from "../middleware/auth.middleware"

const router = express.Router()

router.use(requireAdmin)
router.get("/", StatsController.getUserInfo)
router.get("/getRevenueInfo", StatsController.getRevenueInfo)

export default router
