import { fakeModel, FakeModel } from "../support/fakeModel"
import { appWith, IDS, request, tokenFor } from "../support/http"

jest.mock("../../app/models/user.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/program.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/programForPosturalExercise.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/questionnaire.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/exerciseList.model", () => ({ __esModule: true, default: fakeModel() }))

import ExerciseListModel from "../../app/models/exerciseList.model"
import ProgramModel from "../../app/models/program.model"
import PosturalModel from "../../app/models/programForPosturalExercise.model"
import QuestionnaireModel from "../../app/models/questionnaire.model"
import UserModel from "../../app/models/user.model"
import questionnaireRoutes from "../../app/routes/questionnaire.route"

const User = UserModel as unknown as FakeModel
const Program = ProgramModel as unknown as FakeModel
const Postural = PosturalModel as unknown as FakeModel
const Questionnaire = QuestionnaireModel as unknown as FakeModel
const ExerciseList = ExerciseListModel as unknown as FakeModel

const app = appWith("/questionnaire", questionnaireRoutes)
const token = tokenFor(IDS.patient, "patient")
const Q = { first: "64c000000000000000000001", second: "64c000000000000000000002", third: "64c000000000000000000003" }
const DAY = 24 * 60 * 60 * 1000

const seedExercises = (count: number) =>
  ExerciseList.seed(...["General", "Postural"].flatMap((parent) =>
    Array.from({ length: count }, (_, index) => ({ _id: `${parent}-${index}`, title: `${parent} ${index}`, exerciseParentName: parent }))
  ))

beforeEach(() => {
  User.seed({ _id: IDS.patient, email: "patient@example.test", role: "patient", exerciseStartDate: new Date(Date.now() - 40 * DAY) })
  Program.seed()
  Postural.seed()
  seedExercises(95)
  Questionnaire.seed(
    { _id: Q.first, questionNumber: 1, createdAt: 1, sectionName: "Body", title: "First", imageUrl: ["img"], options: ["Yes", "No"], queryBlock: [
      { selectedOption: "Yes", nextQuestion: Q.third, reportBlock: "Report for yes" },
      { selectedOption: "No" }
    ] },
    { _id: Q.second, questionNumber: 2, createdAt: 2, sectionName: "Mind", title: "Second", queryBlock: [] },
    { _id: Q.third, questionNumber: 3, createdAt: 3, sectionName: "Mind", title: "Third", queryBlock: [] }
  )
})

describe("baseline questionnaire", () => {
  it("starts with the earliest question, including for a returning user", async () => {
    const start = await request(app, "GET", "/questionnaire/retrieveFirstQuestion", { token })
    expect(start.body.data._id).toBe(Q.first)

    await request(app, "POST", `/questionnaire/answer/${Q.first}`, { token, body: { answer: "No" } })
    const again = await request(app, "GET", "/questionnaire/retrieveFirstQuestion", { token })
    expect(again.body.data._id).toBe(Q.first)
  })

  it("follows a branch, and stores the answer and report entry", async () => {
    const { status, body } = await request(app, "POST", `/questionnaire/answer/${Q.first}`, { token, body: { answer: "yes" } })
    expect(status).toBe(200)
    expect(body.data.nextQuestion._id).toBe(Q.third)
    expect(User.store[0].reportBlock[Q.first]).toEqual({ title: "Body", text: "Report for yes", image: ["img"] })
    expect(User.store[0].questionnaireAnswers[Q.first].answer).toBe("yes")
  })

  it("falls through to the next question number, then finishes", async () => {
    const next = await request(app, "POST", `/questionnaire/answer/${Q.first}`, { token, body: { answer: "No" } })
    expect(next.body.data.nextQuestion._id).toBe(Q.second)
    expect(User.store[0].reportBlock).toBeUndefined()

    const last = await request(app, "POST", `/questionnaire/answer/${Q.third}`, { token, body: { answer: "text" } })
    expect(last.body).toEqual({ status: true, message: "Success" })
  })

  it("rejects an empty answer", async () => {
    const { status, body } = await request(app, "POST", `/questionnaire/answer/${Q.first}`, { token, body: { answer: " " } })
    expect(status).toBe(400)
    expect(body.message).toBe("Kindly provide an answer.")
  })
})

describe("program generation", () => {
  it("creates both programs after the first answer only", async () => {
    await request(app, "POST", `/questionnaire/answer/${Q.first}`, { token, body: { answer: "No" } })
    const { templates } = Program.store[0]
    expect(templates.map((week: any) => week.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
    expect(Object.keys(templates[0].days)).toEqual(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"])
    expect(templates[0].days.monday.map((item: any) => item._id)).toEqual(["General-0"])
    expect(templates[1].days.monday.map((item: any) => item._id)).toEqual(["General-7"])
    expect(templates[12].days.sunday.map((item: any) => item._id)).toEqual(["General-90"])
    expect(templates[0].days.monday[0].isComplete).toBe(false)
    expect(Postural.store[0].templates[0].days.monday[0]._id).toBe("Postural-0")

    Program.seed()
    await request(app, "POST", `/questionnaire/answer/${Q.second}`, { token, body: { answer: "x" } })
    expect(Program.store).toHaveLength(0)
  })
})

describe("progress questionnaire", () => {
  it("stores answers separately once the checkpoint is reached", async () => {
    const start = await request(app, "POST", "/questionnaire/answer", { token, body: { days: 30 } })
    expect(start.body.data.nextQuestion._id).toBe(Q.first)

    const next = await request(app, "POST", "/questionnaire/answer", { token, body: { days: 30, questionId: Q.first, answer: "Yes" } })
    expect(next.body.data.nextQuestion._id).toBe(Q.third)
    expect(User.store[0].questionnaireAnswersAfter30Days[Q.first].answer).toBe("Yes")
    expect(User.store[0].reportBlockAfter30Days[Q.first].text).toBe("Report for yes")
    expect(User.store[0].questionnaireAnswers).toBeUndefined()
  })

  it("is closed before the checkpoint, for other periods and once completed", async () => {
    expect((await request(app, "POST", "/questionnaire/answer", { token, body: { days: 60 } })).status).toBe(400)
    expect((await request(app, "POST", "/questionnaire/answer", { token, body: { days: 45 } })).status).toBe(400)
    User.store[0].bmiAfter30Data = { BMI: 22 }
    const done = await request(app, "POST", "/questionnaire/answer", { token, body: { days: 30 } })
    expect(done.status).toBe(400)
    expect(done.body.message).toContain("already completed")
  })
})
