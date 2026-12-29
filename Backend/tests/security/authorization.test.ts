import { Express } from "express"

import { fakeModel, FakeModel } from "../support/fakeModel"
import { IDS, request, tokenFor } from "../support/http"
import { accounts } from "../support/users"

jest.mock("../../app/models/user.model", () => ({ __esModule: true, default: fakeModel() }))

import { createApp } from "../../app/app"
import UserModel from "../../app/models/user.model"

const User = UserModel as unknown as FakeModel
const app = createApp()

interface Route { method: string, path: string }

/** Reads every mounted route from Express, so a new route is covered without touching this test. */
const listRoutes = (target: Express): Route[] => {
  const routes: Route[] = []
  const visit = (stack: any[], prefix: string) => stack.forEach((layer) => {
    if (layer.route) {
      const paths = [layer.route.path].flat() as string[]
      paths.forEach((path) => Object.keys(layer.route.methods).forEach((method) =>
        routes.push({ method: method.toUpperCase(), path: `${prefix}${path}` })))
    } else if (layer.name === "router") {
      const mount = /^\\\/([A-Za-z-]+)/.exec(layer.regexp.source.replace(/^\^/, ""))
      visit(layer.handle.stack, `${prefix}/${mount?.[1] ?? ""}`)
    }
  })
  visit((target as any)._router.stack, "")
  return routes
}

const routes = listRoutes(app)
const PUBLIC = (path: string) => path === "/" || path === "/stripe-hooks" || path === "/financial/" || path.startsWith("/auth/")
const PATIENT_ROUTES = /^\/(financial\/|program\/|user\/|questionnaire\/(retrieveFirstQuestion|generateReportBlock|answer))/
const fill = (path: string, id: string) => path.replace(/:[A-Za-z]+/g, id)

const protectedRoutes = routes.filter(({ path }) => !PUBLIC(path))
const adminWrites = protectedRoutes.filter(({ method, path }) => method !== "GET" && !PATIENT_ROUTES.test(path))
const adminAreas = protectedRoutes.filter(({ path }) =>
  /^\/(admin|stats|category|subCategory|microCategory)\//.test(path) || /^\/questionnaire\/(retrieveQ|list|search)/.test(path))
const paidContent = protectedRoutes.filter(({ method, path }) =>
  /^\/(program|exercise|nutritionExample|stressManagement|nutritionInformation|exerciseInformation)\//.test(path) && method === "GET")

const cases = (list: Route[]) => list.map(({ method, path }) => [method, path])

beforeEach(() => User.seed(...accounts()))

describe("route authorisation", () => {
  it("finds the routes of the application", () => {
    expect(protectedRoutes.length).toBeGreaterThan(60)
    expect(adminWrites.length).toBeGreaterThan(30)
    expect(paidContent.length).toBeGreaterThan(15)
  })

  it.each(cases(protectedRoutes))("%s %s needs a login", async (method, path) => {
    expect((await request(app, method, fill(path, IDS.patient))).status).toBe(401)
  })

  it.each(cases([...adminWrites, ...adminAreas]))("%s %s is closed to patients", async (method, path) => {
    const { status } = await request(app, method, fill(path, IDS.patient), { token: tokenFor(IDS.patient, "patient") })
    expect(status).toBe(403)
  })

  it.each(cases(paidContent))("%s %s is closed to patients without a plan", async (method, path) => {
    const { status } = await request(app, method, fill(path, IDS.patient), { token: tokenFor(IDS.unpaidPatient, "patient") })
    expect(status).toBe(403)
  })
})

describe("access to other accounts", () => {
  it.each(["GET", "PUT"])("%s /user/:id rejects another patient", async (method) => {
    const { status } = await request(app, method, `/user/${IDS.otherPatient}`, { token: tokenFor(IDS.patient, "patient"), body: method === "PUT" ? { firstName: "X" } : undefined })
    expect(status).toBe(403)
  })

  it("lets a patient change only the allowed profile fields", async () => {
    const { status } = await request(app, "PUT", `/user/${IDS.unpaidPatient}`, {
      token: tokenFor(IDS.unpaidPatient, "patient"),
      body: { firstName: "New", isPaid: true, role: "admin", email: "taken@example.test" }
    })
    expect(status).toBe(200)
    const user = User.store.find(({ _id }) => _id === IDS.unpaidPatient)
    expect(user).toMatchObject({ firstName: "New", role: "patient", email: "unpaid@example.test" })
    expect(user?.isPaid).toBeUndefined()
  })
})

describe("tokens", () => {
  it("uses the stored role, not the role in the token", async () => {
    expect((await request(app, "GET", "/stats", { token: tokenFor(IDS.patient, "admin") })).status).toBe(403)
  })

  it("rejects a deleted account and a forged token", async () => {
    User.store[0].isDeleted = true
    expect((await request(app, "GET", `/user/${IDS.patient}`, { token: tokenFor(IDS.patient, "patient") })).status).toBe(401)
    const unsigned = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString("base64url")}.${Buffer.from(JSON.stringify({ id: IDS.admin })).toString("base64url")}.`
    expect((await request(app, "GET", "/stats", { token: unsigned })).status).toBe(401)
  })
})

describe("responses", () => {
  it("sets security headers and reports unknown routes", async () => {
    const { status, headers } = await request(app, "GET", "/missing")
    expect(status).toBe(404)
    expect(headers.get("x-content-type-options")).toBe("nosniff")
    expect(headers.get("x-powered-by")).toBeNull()
  })
})
