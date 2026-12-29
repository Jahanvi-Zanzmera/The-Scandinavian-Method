import express from "express"

import AdminController from "../controllers/admin.controller"
import { requireAdmin } from "../middleware/auth.middleware"

const router = express.Router()

router.use(requireAdmin)
router.get("/getAdmin/:id", AdminController.getAdmin)
router.put("/createAdmin", AdminController.createAdmin)
router.post("/updateAdmin/:id", AdminController.updateAdmin)
router.delete("/deleteAdmin/:id", AdminController.deleteAdmin)

export default router
