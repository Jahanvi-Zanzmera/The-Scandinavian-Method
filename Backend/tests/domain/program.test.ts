import { fakeModel, FakeModel } from "../support/fakeModel"
import { appWith, IDS, request, tokenFor } from "../support/http"

jest.mock("../../app/models/user.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/program.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/programForPosturalExercise.model", () => ({ __esModule: true, default: fakeModel() }))

import ProgramModel from "../../app/models/program.model"
import PosturalModel from "../../app/models/programForPosturalExercise.model"
import UserModel from "../../app/models/user.model"
import programRoutes from "../../app/routes/program.route"

const User = UserModel as unknown as FakeModel
const Program = ProgramModel as unknown as FakeModel
const Postural = PosturalModel as unknown as FakeModel

const app = appWith("/program", programRoutes)
const token = tokenFor(IDS.patient, "patient")
const exercise = (id: string, parent: string, isComplete: boolean) => ({ _id: id, title: id, exerciseParentName: parent, isComplete })

beforeEach(() => {
  User.seed({ _id: IDS.patient, role: "patient", isPaid: true, reportBlock: {
    q1: { title: "Body", text: "a" }, q2: { title: "Mind", text: "b" }, q3: { title: "Body", text: "c" }
  } })
  Program.seed({ _id: "p1", userId: IDS.patient, templates: [
    { _id: "w1", week: 1, days: { monday: [exercise("g1", "General", true)], tuesday: [exercise("g2", "General", false)], sunday: [] } },
    { _id: "w2", week: 2, days: { monday: [exercise("g3", "General", true)] } }
  ] })
  Postural.seed({ _id: "p2", userId: IDS.patient, templates: [
    { _id: "pw1", week: 1, days: { monday: [exercise("s1", "Postural", false)] } }
  ] })
})

describe("program progress", () => {
  it("returns both programs with day and week completion", async () => {
    const { status, body } = await request(app, "GET", "/program", { token })
    expect(status).toBe(200)
    const [first, second] = body.data.templateForGeneral
    expect(first.weekCompleted).toBe(false)
    expect(first.days).toBeUndefined()
    expect(first.Exercises.map((day: any) => [day.day, day.dayCompleted, day.exercise.length])).toEqual([
      ["monday", true, 1], ["tuesday", false, 1]
    ])
    expect(second.weekCompleted).toBe(true)
    expect(body.data.templateForPostural).toHaveLength(1)
  })

  it("returns one category with its program id", async () => {
    const general = await request(app, "GET", "/program/general", { token })
    expect(general.body.data._id).toBe("p1")
    expect(general.body.data.templates[0].Exercises.map((day: any) => day.day)).toEqual(["monday", "tuesday"])

    const postural = await request(app, "GET", "/program/postural", { token })
    expect(postural.body.data._id).toBe("p2")
    expect(postural.body.data.templates[0].Exercises[0].exercise[0]._id).toBe("s1")
  })

  it("updates the status of one exercise", async () => {
    const { status } = await request(app, "PUT", "/program/p1/status/w1", {
      token, body: { status: true, day: "Tuesday", exerciseId: "g2", exerciseType: "General" }
    })
    expect(status).toBe(200)
    expect(Program.store[0].templates[0].days.tuesday[0].isComplete).toBe(true)
    expect(Program.store[0].templates[1].days.monday[0].isComplete).toBe(true)
  })

  it("updates the status of a postural exercise", async () => {
    const { status } = await request(app, "PUT", "/program/p2/status/pw1", {
      token, body: { status: true, day: "monday", exerciseId: "s1", exerciseType: "postural" }
    })
    expect(status).toBe(200)
    expect(Postural.store[0].templates[0].days.monday[0].isComplete).toBe(true)
  })

  it("groups the report by section", async () => {
    const { body } = await request(app, "GET", "/program/report", { token })
    expect(Object.keys(body.data)).toEqual(["Body", "Mind"])
    expect(body.data.Body.map((entry: any) => entry.text)).toEqual(["a", "c"])
  })

  it("rejects requests without a patient token", async () => {
    expect((await request(app, "GET", "/program", { token: tokenFor(IDS.admin, "admin") })).status).toBe(401)
    expect((await request(app, "GET", "/program")).status).toBe(401)
  })
})
