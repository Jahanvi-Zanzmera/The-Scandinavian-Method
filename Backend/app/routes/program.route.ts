import express from "express"

import ProgramController from "../controllers/program.controller"
import { requirePaidPatient } from "../middleware/auth.middleware"

const router = express.Router()

router.use(requirePaidPatient)
router.get(["/", "/dayexerciselist"], ProgramController.getCombinedProgram)
router.get("/general", ProgramController.getProgram("general"))
router.get("/postural", ProgramController.getProgram("postural"))
router.get("/pendingExercises", ProgramController.getPendingExercises)
router.get("/report", ProgramController.getReport)
router.put("/:id/status/:templateId", ProgramController.setExerciseStatus)
router.put("/:templateId/exercise/:exerciseId", ProgramController.completeExercise)

export default router
