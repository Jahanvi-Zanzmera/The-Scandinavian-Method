import { ProgramDayInterface, ProgramDayWithWeek, ProgramWeekInterface } from "@/libs/interfaces"

const WEEKS_PER_STAGE = 4
const DAYS_PER_STAGE = 28

export const STAGES = ["Stage 1", "Stage 2", "Stage 3"]

export interface CalendarDay {
  dayCount: number
  isDone: boolean
  /** The first day that still has to be done. */
  isNext: boolean
}

export const flattenProgram = (weeks: ProgramWeekInterface[] = []): ProgramDayWithWeek[] =>
  weeks.flatMap((week) => week.Exercises.map((day) => ({ ...day, weekId: week._id })))

/** Day numbers start at 1. Without a day number, the whole program is returned. */
export const selectDay = <T>(days: T[], day: string | string[] | undefined): T[] =>
  day === undefined ? days : days.slice(Number(day) - 1, Number(day))

/** Share of completed exercises, in percent. */
export const calculateProgress = (days: ProgramDayInterface[]): number => {
  const exercises = days.flatMap((day) => day.exercise)
  if (exercises.length === 0) return 0
  return (exercises.filter((exercise) => exercise.isComplete).length / exercises.length) * 100
}

const isDayDone = (day: ProgramDayInterface | undefined) => day?.exercise.every((exercise) => exercise.isComplete) ?? false

/** A calendar day is done when its general and its postural exercises are done. */
export const buildCalendar = (general: ProgramWeekInterface[], postural: ProgramWeekInterface[], stage: string): CalendarDay[] => {
  const stageIndex = Math.max(0, STAGES.indexOf(stage))
  const weeksOfStage = (weeks: ProgramWeekInterface[]) =>
    flattenProgram(weeks.slice(stageIndex * WEEKS_PER_STAGE, (stageIndex + 1) * WEEKS_PER_STAGE))

  const posturalDays = weeksOfStage(postural)
  const done = weeksOfStage(general).map((day, index) => isDayDone(day) && isDayDone(posturalDays[index]))
  const next = done.indexOf(false)
  return done.map((isDone, index) => ({
    dayCount: stageIndex * DAYS_PER_STAGE + index + 1,
    isDone,
    isNext: index === next
  }))
}
