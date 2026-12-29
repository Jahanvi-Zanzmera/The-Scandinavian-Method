import express, { Router } from "express"

import { createInformationController } from "../controllers/information.controller"
import { requireAdmin, requireContentAccess } from "../middleware/auth.middleware"
import { exerciseInformationService, InformationService, nutritionInformationService } from "../services/information.service"

const createInformationRoutes = (service: InformationService, name: string): Router => {
  const router = express.Router()
  const controller = createInformationController(service)

  router.get(`/retrieve${name}`, requireContentAccess, controller.retrieve)
  router.post(`/create${name}`, requireAdmin, controller.create)
  router.put(`/update${name}/:id`, requireAdmin, controller.update)
  router.delete(`/delete${name}/:id`, requireAdmin, controller.remove)

  return router
}

export const nutritionInformationRoutes = createInformationRoutes(nutritionInformationService, "NutritionInformation")
export const exerciseInformationRoutes = createInformationRoutes(exerciseInformationService, "ExerciseInformation")
