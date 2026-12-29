import { ProgramExercise, ProgramWeek, WEEKDAYS } from "../interfaces/program.interface"
import ExerciseList from "../models/exerciseList.model"
import Program from "../models/program.model"
import ProgramForPosturalExercise from "../models/programForPosturalExercise.model"
import User from "../models/user.model"

const PROGRAM_WEEKS = 13

/** Assigns one exercise per day and starts again from the first exercise when the list runs out. */
export const buildProgramWeeks = (exercises: ProgramExercise[]): ProgramWeek[] =>
  Array.from({ length: PROGRAM_WEEKS }, (_unused, weekIndex) => ({
    week: weekIndex + 1,
    days: Object.fromEntries(WEEKDAYS.map((day, dayIndex) => {
      const position = weekIndex * WEEKDAYS.length + dayIndex
      return [day, [exercises[position % exercises.length]]]
    }))
  }))

const loadExercises = async (category: RegExp): Promise<ProgramExercise[]> => {
  const exercises = await ExerciseList.find({ exerciseParentName: category })
  if (exercises.length === 0) throw new Error(`No exercises found for ${String(category)}`)
  return exercises.map((exercise) => ({ ...exercise.toObject(), isComplete: false }))
}

const generate = async (model: typeof Program, userId: string, category: RegExp) => {
  const templates = buildProgramWeeks(await loadExercises(category))
  await model.findOneAndUpdate({ userId }, { $set: { templates, userId } }, { upsert: true })
}

/** Creates the exercise programs once, when the patient has answered the first question. */
export const generateProgramsForUser = async (userId: string): Promise<void> => {
  const user = await User.findById(userId)
  const answerCount = Object.keys(user?.toObject().questionnaireAnswers ?? {}).length
  if (answerCount !== 1) return

  await Promise.all([
    generate(Program, userId, /General/i),
    generate(ProgramForPosturalExercise, userId, /Postural/i)
  ])
}
