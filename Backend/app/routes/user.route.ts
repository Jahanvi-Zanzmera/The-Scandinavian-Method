import express from "express"

import UserController from "../controllers/user.controller"
import { requireSelfOrAdmin } from "../middleware/auth.middleware"

const router = express.Router()

router.get("/:id", requireSelfOrAdmin, UserController.getUser)
router.put("/:id", requireSelfOrAdmin, UserController.updateUser)

export default router
