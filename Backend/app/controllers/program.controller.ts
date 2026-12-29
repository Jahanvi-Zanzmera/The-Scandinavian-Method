import { groupReportBySection } from "../domain/questionnaire-flow"
import { ProgramCategory } from "../interfaces/program.interface"
import { currentUser } from "../middleware/auth.middleware"
import ProgramService, { toCategory } from "../services/program.service"
import UserService from "../services/user.service"
import { asyncHandler, sendSuccess } from "../utils/http"
import { optionalString, requireString } from "../utils/validation"

const RETRIEVED = "Successfully retrieved."
const UPDATED = "Program Record Updated"

const getProgram = (category: ProgramCategory) => asyncHandler(async (req, res) => {
  sendSuccess(res, await ProgramService.getProgram(currentUser(req).id, category), RETRIEVED)
})

const getCombinedProgram = asyncHandler(async (req, res) => {
  sendSuccess(res, await ProgramService.getCombinedProgram(currentUser(req).id), RETRIEVED)
})

const getPendingExercises = asyncHandler(async (req, res) => {
  sendSuccess(res, await ProgramService.getPendingWeeks(currentUser(req).id), RETRIEVED)
})

const setExerciseStatus = asyncHandler(async (req, res) => {
  const program = await ProgramService.setExerciseStatus({
    userId: currentUser(req).id,
    category: toCategory(optionalString(req.body, "exerciseType")),
    weekId: req.params.templateId,
    day: requireString(req.body, "day"),
    exerciseId: requireString(req.body, "exerciseId"),
    isComplete: requireString(req.body, "status") === "true"
  })
  sendSuccess(res, program, UPDATED)
})

const completeExercise = asyncHandler(async (req, res) => {
  const program = await ProgramService.setExerciseStatus({
    userId: currentUser(req).id,
    category: "general",
    weekId: req.params.templateId,
    day: requireString(req.body, "day"),
    exerciseId: req.params.exerciseId,
    isComplete: true
  })
  sendSuccess(res, program, UPDATED)
})

const getReport = asyncHandler(async (req, res) => {
  const user = await UserService.findById(currentUser(req).id)
  const report = groupReportBySection(user.reportBlock)
  sendSuccess(res, report, report ? "Report generated" : "Report not generated")
})

export default { getProgram, getCombinedProgram, getPendingExercises, setExerciseStatus, completeExercise, getReport }
