import express from "express"

import NutritionExampleController from "../controllers/nutrition-example.controller"
import { requireAdmin, requireContentAccess } from "../middleware/auth.middleware"
import { adminMedia } from "../middleware/upload.middleware"

const router = express.Router()

router.get("/searchMeals/all", requireContentAccess, NutritionExampleController.searchMeals)

router.get("/", requireContentAccess, NutritionExampleController.listCategories)
router.post("/", requireAdmin, NutritionExampleController.createCategory)
router.get("/:id", requireContentAccess, NutritionExampleController.getCategory)
router.put("/:id", requireAdmin, NutritionExampleController.updateCategory)
router.delete("/:id", requireAdmin, NutritionExampleController.deleteCategory)

router.post("/:id/meal", requireAdmin, adminMedia, NutritionExampleController.createMeal)
router.get("/:id/meal/:mealId", requireContentAccess, NutritionExampleController.getMeal)
router.put("/:id/meal/:mealId", requireAdmin, adminMedia, NutritionExampleController.updateMeal)
router.delete("/:id/meal/:mealId", requireAdmin, NutritionExampleController.deleteMeal)

export default router
