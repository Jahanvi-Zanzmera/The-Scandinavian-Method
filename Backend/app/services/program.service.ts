import { pendingWeeks, summarizeProgram } from "../domain/program-progress"
import { badRequest, orNotFound } from "../exceptions/HttpException"
import { ProgramCategory, ProgramDocument, Weekday, WEEKDAYS } from "../interfaces/program.interface"
import Program from "../models/program.model"
import ProgramForPosturalExercise from "../models/programForPosturalExercise.model"

const NO_PROGRAM = "Exercise program does not exist."

const MODELS: Record<ProgramCategory, typeof Program> = { general: Program, postural: ProgramForPosturalExercise }

export const toCategory = (value: string | undefined): ProgramCategory =>
  value?.toLowerCase() === "postural" ? "postural" : "general"

const toWeekday = (value: string): Weekday => {
  const day = WEEKDAYS.find((weekday) => weekday === value.toLowerCase())
  if (!day) throw badRequest("day is invalid")
  return day
}

const findProgram = async (userId: string, category: ProgramCategory): Promise<ProgramDocument | null> =>
  await MODELS[category].findOne({ userId })

/** Returns the program of one category with day and week completion, or undefined before it is generated. */
const getProgram = async (userId: string, category: ProgramCategory) => {
  const program = (await findProgram(userId, category))?.toObject()
  return program && { ...program, templates: summarizeProgram(program.templates, category) }
}

const getCombinedProgram = async (userId: string) => {
  const [general, postural] = await Promise.all([getProgram(userId, "general"), getProgram(userId, "postural")])
  return {
    generalProgramId: general?._id,
    posturalProgramId: postural?._id,
    templateForGeneral: general?.templates ?? [],
    templateForPostural: postural?.templates ?? []
  }
}

const getPendingWeeks = async (userId: string) => {
  const program = orNotFound(await findProgram(userId, "general"), NO_PROGRAM)
  return pendingWeeks(program.toObject().templates)
}

export interface ExerciseStatusUpdate {
  userId: string
  category: ProgramCategory
  weekId: string
  day: string
  exerciseId: string
  isComplete: boolean
}

/** Only searches the programs of the given user, so another user's program can never be changed. */
const setExerciseStatus = async ({ userId, category, weekId, day, exerciseId, isComplete }: ExerciseStatusUpdate) => {
  const weekday = toWeekday(day)
  const program = orNotFound(await findProgram(userId, category), NO_PROGRAM).toObject<ProgramDocument>()
  const week = orNotFound(program.templates.find(({ _id }) => String(_id) === weekId), NO_PROGRAM)

  const exercises = (week.days[weekday] ?? []).map((exercise) =>
    String(exercise._id) === exerciseId ? { ...exercise, isComplete } : exercise
  )
  return orNotFound(await MODELS[category].findOneAndUpdate(
    { _id: program._id, userId, "templates._id": weekId },
    { $set: { [`templates.$.days.${weekday}`]: exercises } },
    { new: true }
  ), NO_PROGRAM)
}

export default { getProgram, getCombinedProgram, getPendingWeeks, setExerciseStatus }
