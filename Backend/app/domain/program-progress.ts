import { DaySummary, ProgramCategory, ProgramDays, ProgramExercise, ProgramWeek, WeekSummary, WEEKDAYS } from "../interfaces/program.interface"

const allComplete = (exercises: ProgramExercise[]) => exercises.every((exercise) => Boolean(exercise.isComplete))

const summarizeDays = (days: ProgramDays, category: ProgramCategory): DaySummary[] =>
  WEEKDAYS
    .map((day) => {
      const exercises = days[day] ?? []
      return {
        day,
        dayCompleted: allComplete(exercises),
        exercise: exercises.filter((exercise) => exercise.exerciseParentName?.toLowerCase() === category)
      }
    })
    .filter((summary) => summary.exercise.length > 0)

/** Computes day and week completion for one exercise category. */
export const summarizeProgram = (weeks: ProgramWeek[], category: ProgramCategory): WeekSummary[] =>
  weeks.map(({ days, ...week }) => ({
    ...week,
    weekCompleted: allComplete(WEEKDAYS.flatMap((day) => days[day] ?? [])),
    Exercises: summarizeDays(days, category)
  }))

/** Keeps only the exercises that still have to be done. */
export const pendingWeeks = (weeks: ProgramWeek[]): ProgramWeek[] =>
  weeks.map((week) => ({
    ...week,
    days: Object.fromEntries(
      Object.entries(week.days).map(([day, exercises]) => [day, exercises?.filter((exercise) => !exercise.isComplete)])
    )
  }))
