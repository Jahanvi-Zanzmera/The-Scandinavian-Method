import express, { Router } from "express"

import { createTaxonomyController } from "../controllers/taxonomy.controller"
import { requireAdmin } from "../middleware/auth.middleware"
import { categoryService, microCategoryService, subCategoryService, TaxonomyService } from "../services/taxonomy.service"

const createTaxonomyRoutes = (service: TaxonomyService, singular: string, plural: string): Router => {
  const router = express.Router()
  const controller = createTaxonomyController(service)

  router.use(requireAdmin)
  router.put(`/create${singular}`, controller.create)
  router.get(`/retrieve${singular}/:id`, controller.retrieve)
  router.get(`/list${plural}`, controller.list)
  router.post(`/update${singular}/:id`, controller.update)
  router.delete(`/delete${singular}/:id`, controller.remove)

  return router
}

export const categoryRoutes = createTaxonomyRoutes(categoryService, "Category", "Categories")
export const subCategoryRoutes = createTaxonomyRoutes(subCategoryService, "SubCategory", "SubCategories")
export const microCategoryRoutes = createTaxonomyRoutes(microCategoryService, "MicroCategory", "MicroCategories")
