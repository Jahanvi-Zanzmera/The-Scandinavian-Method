import { buildCalendar, calculateProgress, flattenProgram, selectDay, STAGES } from "@/domain/program"
import { ProgramWeekInterface } from "@/libs/interfaces"

/** Creates a program with one exercise per day, of which the first `doneDays` are complete. */
const createProgram = (doneDays: number): ProgramWeekInterface[] =>
  Array.from({ length: 13 }, (_week, week) => ({
    _id: `week${week}`,
    week: week + 1,
    weekCompleted: false,
    Exercises: Array.from({ length: 7 }, (_day, day) => ({
      day: `day${day + 1}`,
      dayCompleted: false,
      exercise: [{ _id: "e", title: "", description: "", isComplete: week * 7 + day < doneDays }]
    }))
  }))

it("keeps the week of each day", () => {
  const days = flattenProgram(createProgram(0))
  expect(days).toHaveLength(91)
  expect(days[7].weekId).toBe("week1")
  expect(flattenProgram(undefined)).toEqual([])
})

it("selects one day or the whole program", () => {
  expect(selectDay(["a", "b", "c"], "2")).toEqual(["b"])
  expect(selectDay(["a", "b"], undefined)).toEqual(["a", "b"])
})

it("calculates the share of completed exercises", () => {
  expect(calculateProgress(flattenProgram(createProgram(91)))).toBe(100)
  expect(calculateProgress(flattenProgram(createProgram(13)).slice(0, 26))).toBe(50)
  expect(calculateProgress([])).toBe(0)
})

describe("buildCalendar", () => {
  it("counts a day as done when both programs are done", () => {
    const calendar = buildCalendar(createProgram(5), createProgram(3), STAGES[0])
    expect(calendar).toHaveLength(28)
    expect(calendar.filter(({ isDone }) => isDone)).toHaveLength(3)
    expect(calendar.filter(({ isNext }) => isNext).map(({ dayCount }) => dayCount)).toEqual([4])
  })

  it("numbers the days of later stages in sequence", () => {
    const calendar = buildCalendar(createProgram(30), createProgram(30), STAGES[1])
    expect(calendar[0]).toEqual({ dayCount: 29, isDone: true, isNext: false })
    expect(calendar.find(({ isNext }) => isNext)?.dayCount).toBe(31)
  })
})
