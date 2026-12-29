import express from "express"

import ExerciseController from "../controllers/exercise.controller"
import { requireAdmin, requireContentAccess } from "../middleware/auth.middleware"
import { adminMedia } from "../middleware/upload.middleware"

const router = express.Router()

router.get("/listExercises", requireContentAccess, ExerciseController.listCategories)
router.get("/retrieveExercise/:id", requireContentAccess, ExerciseController.getCategory)
router.get("/retrieveExerciseByTitle/:title", requireContentAccess, ExerciseController.getTagsByTitle)
router.post("/createExercise", requireAdmin, ExerciseController.createCategory)
router.put("/updateExercise/:id", requireAdmin, ExerciseController.updateCategory)
router.delete("/deleteExercise/:id", requireAdmin, ExerciseController.deleteCategory)

router.get("/searchExerciseList", requireContentAccess, ExerciseController.search)
router.get("/exerciseListByTagId/:tagId", requireContentAccess, ExerciseController.listByTag)
router.get("/getExerciseListDays/:exerciseParentId", requireContentAccess, ExerciseController.listDays)
router.get("/exerciseList/:id", requireContentAccess, ExerciseController.getExercise)
router.post("/exerciseList", requireAdmin, adminMedia, ExerciseController.createExercise)
router.put("/exerciseList/:id", requireAdmin, adminMedia, ExerciseController.updateExercise)
router.delete("/exerciseList/:id", requireAdmin, ExerciseController.deleteExercise)

router.post("/tag/:id", requireAdmin, ExerciseController.addTag)
router.put("/tag/:id/details/:tagId", requireAdmin, ExerciseController.updateTag)
router.delete("/tag/:id/details/:tagId", requireAdmin, ExerciseController.deleteTag)

export default router
