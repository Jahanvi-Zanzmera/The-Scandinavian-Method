import express from "express"

import QuestionnaireController from "../controllers/questionnaire.controller"
import { requireAdmin, requirePatient } from "../middleware/auth.middleware"
import { adminMedia, patientForm } from "../middleware/upload.middleware"

const router = express.Router()

router.put("/createQuestionnaire", requireAdmin, adminMedia, QuestionnaireController.createQuestionnaire)
router.get("/retrieveQuestionnaire/:id", requireAdmin, QuestionnaireController.getQuestionnaire)
router.get("/listQuestionnaire", requireAdmin, QuestionnaireController.listQuestionnaires)
router.get("/searchQuestionnaires", requireAdmin, QuestionnaireController.searchQuestionnaires)
router.get("/listAllQuestionnaires", requireAdmin, QuestionnaireController.listAllQuestionnaires)
router.post("/updateQuestionnaire/:id", requireAdmin, adminMedia, QuestionnaireController.updateQuestionnaire)
router.delete("/deleteQuestionnaire/:id", requireAdmin, QuestionnaireController.deleteQuestionnaire)

router.get("/retrieveFirstQuestion", requirePatient, QuestionnaireController.retrieveFirstQuestion)
router.get("/generateReportBlock", requirePatient, QuestionnaireController.getReport)
router.post("/answer/:questionId", requirePatient, patientForm, QuestionnaireController.answerQuestion)
router.post("/answer", requirePatient, patientForm, QuestionnaireController.answerProgressQuestion)

export default router
