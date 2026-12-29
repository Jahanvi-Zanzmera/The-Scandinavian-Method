import { collectMissingBmi, isCheckpointReached } from "../../app/domain/assessment"
import { buildProgramWeeks } from "../../app/domain/program-generation"
import { ProgramExercise } from "../../app/interfaces/program.interface"

describe("program generation", () => {
  const exercises = (count: number) => Array.from({ length: count }, (_unused, index) => ({ _id: `e${index}` })) as unknown as ProgramExercise[]

  it("fills 13 full weeks in order", () => {
    const weeks = buildProgramWeeks(exercises(91))
    expect(weeks).toHaveLength(13)
    const ids = weeks.flatMap(({ days }) => Object.values(days).flatMap((day) => (day ?? []).map(({ _id }) => _id)))
    expect(ids).toEqual(exercises(91).map(({ _id }) => _id))
  })

  it("repeats the list when there are fewer exercises than days", () => {
    const weeks = buildProgramWeeks(exercises(3))
    expect(Object.values(weeks[0].days).map((day) => day?.[0]._id)).toEqual(["e0", "e1", "e2", "e0", "e1", "e2", "e0"])
  })
})

describe("checkpoints", () => {
  const now = new Date("2024-03-31T12:00:00Z")

  it.each([
    [undefined, false],
    [new Date("2024-02-29T23:59:59Z"), true],
    [new Date("2024-03-01T00:00:00Z"), false]
  ])("start %s is reached: %s", (start, expected) => expect(isCheckpointReached(start, 30, now)).toBe(expected))
})

describe("BMI results", () => {
  it("copies each assessment to its own field and ignores invalid answers", () => {
    const answer = (value: string) => ({ body: { answer: value } })
    const user = {
      bmiData: { bmi: 1 },
      questionnaireAnswers: answer('{"bmi":2}'),
      questionnaireAnswersAfter30Days: answer('{"bmi":30}'),
      questionnaireAnswersAfter60Days: answer("not json"),
      questionnaireAnswersAfter90Days: answer('{"bmi":90}')
    }
    expect(collectMissingBmi(user as any, "body")).toEqual({ bmiAfter30Data: { bmi: 30 }, bmiAfter90Data: { bmi: 90 } })
  })
})
