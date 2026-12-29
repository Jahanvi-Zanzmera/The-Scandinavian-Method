import express from "express"

import StripeController from "../controllers/stripe.controller"
import { requirePatient } from "../middleware/auth.middleware"

const router = express.Router()

router.get("/", StripeController.listProducts)

router.use(requirePatient)
router.post("/createSubscription", StripeController.createSubscription)
router.post("/upgradeSubscription", StripeController.upgradeSubscription)
router.post("/unsubscribe", StripeController.unsubscribe)
router.post("/charge", StripeController.chargeCard)
router.post("/checkout", StripeController.checkout)

export default router
