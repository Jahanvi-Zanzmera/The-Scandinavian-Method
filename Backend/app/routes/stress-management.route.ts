import express from "express"

import StressManagementController from "../controllers/stress-management.controller"
import { requireAdmin, requireContentAccess } from "../middleware/auth.middleware"
import { adminMedia } from "../middleware/upload.middleware"

const router = express.Router()

router.get("/search/all", requireContentAccess, StressManagementController.searchDetails)

router.get("/", requireContentAccess, StressManagementController.listCategories)
router.post("/", requireAdmin, StressManagementController.createCategory)
router.get("/:id", requireContentAccess, StressManagementController.getCategory)
router.put("/:id", requireAdmin, StressManagementController.updateCategory)
router.delete("/:id", requireAdmin, StressManagementController.deleteCategory)

router.post("/:id/detail", requireAdmin, adminMedia, StressManagementController.createDetail)
router.get("/:id/detail/:detailId", requireContentAccess, StressManagementController.getDetail)
router.put("/:id/detail/:detailId", requireAdmin, adminMedia, StressManagementController.updateDetail)
router.delete("/:id/detail/:detailId", requireAdmin, StressManagementController.deleteDetail)

export default router
