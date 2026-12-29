import { fakeModel, FakeModel } from "../support/fakeModel"
import { IDS, request } from "../support/http"
import { accounts, PASSWORD } from "../support/users"

jest.mock("../../app/models/user.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/models/token.model", () => ({ __esModule: true, default: fakeModel() }))
jest.mock("../../app/services/email.service", () => ({
  __esModule: true,
  default: {
    sendEmailVerification: jest.fn(),
    sendAdminLoginLink: jest.fn(),
    sendPasswordReset: jest.fn(),
    sendPasswordChanged: jest.fn()
  }
}))

import { createApp } from "../../app/app"
import TokenModel from "../../app/models/token.model"
import UserModel from "../../app/models/user.model"
import emailService from "../../app/services/email.service"
import { hashToken } from "../../app/utils/tokens"

const User = UserModel as unknown as FakeModel
const Token = TokenModel as unknown as FakeModel
const emails = emailService as unknown as Record<string, jest.Mock>

const app = createApp()
const post = (path: string, body: unknown) => request(app, "POST", path, { body })
const find = (id: string) => User.store.find((user) => user._id === id) as Record<string, any>

beforeEach(() => {
  User.seed(...accounts())
  Token.seed()
  jest.clearAllMocks()
  Object.assign(find(IDS.admin), { toJSON: () => ({ email: "admin@example.test" }) })
})

describe("login", () => {
  it("returns a token for valid credentials", async () => {
    const { status, body, headers } = await post("/auth/login", { email: "patient@example.test", password: PASSWORD })
    expect(status).toBe(200)
    expect(body.data.token).toBe(headers.get("auth-token"))
  })

  it("answers the same for an unknown account and a wrong password", async () => {
    const unknown = await post("/auth/login", { email: "nobody@example.test", password: PASSWORD })
    const wrong = await post("/auth/login", { email: "patient@example.test", password: "wrong-password-1" })
    expect(unknown.status).toBe(400)
    expect(unknown.body).toEqual(wrong.body)
  })

  it("rejects unverified accounts and query operators", async () => {
    find(IDS.patient).isVerified = false
    expect((await post("/auth/login", { email: "patient@example.test", password: PASSWORD })).status).toBe(400)
    expect((await post("/auth/login", { email: { $ne: null }, password: PASSWORD })).status).toBe(400)
  })

  it("limits repeated attempts for one account", async () => {
    const attempt = () => post("/auth/login", { email: "guess@example.test", password: "wrong-password-1" })
    for (let count = 0; count < 10; count++) expect((await attempt()).status).toBe(400)
    expect((await attempt()).status).toBe(429)
  })
})

describe("admin login", () => {
  it("needs the emailed link, which works once", async () => {
    const started = await post("/auth/adminLogin", { email: "admin@example.test", password: PASSWORD })
    expect(started.status).toBe(200)
    const [, token] = emails.sendAdminLoginLink.mock.calls[0]
    expect(started.raw).not.toContain(token)
    expect(find(IDS.admin).loginSecure).toBe(hashToken(token))

    const link = `/auth/checkAuthentication/admin@example.test/${token}`
    expect((await request(app, "GET", link)).body.data.accessToken).toEqual(expect.any(String))
    expect((await request(app, "GET", link)).status).toBe(400)
  })

  it("rejects patients and expired links", async () => {
    expect((await post("/auth/adminLogin", { email: "patient@example.test", password: PASSWORD })).status).toBe(400)
    Object.assign(find(IDS.admin), { loginSecure: hashToken("old"), loginSecureExpires: new Date(0) })
    expect((await request(app, "GET", "/auth/checkAuthentication/admin@example.test/old")).status).toBe(400)
  })
})

describe("registration and password reset", () => {
  it("always creates a patient and stores only the hash of the token", async () => {
    const { status } = await post("/auth/register", {
      email: "new@example.test", password: "long-enough-1", firstName: "New", lastName: "User", age: "30", role: "admin", isPaid: true
    })
    expect(status).toBe(200)
    const created = User.store.find((user) => user.email === "new@example.test")
    expect(created?.role).toBe("patient")
    expect(created?.isPaid).toBeUndefined()
    expect(Token.store[0].token).toBe(hashToken(emails.sendEmailVerification.mock.calls[0][2]))
  })

  it("does not reveal whether an address has an account", async () => {
    const known = await post("/auth/forgot-password", { email: "patient@example.test" })
    const unknown = await post("/auth/forgot-password", { email: "nobody@example.test" })
    expect(known.body).toEqual(unknown.body)
    expect(emails.sendPasswordReset).toHaveBeenCalledTimes(1)
  })

  it("resets the password once with a valid token", async () => {
    await post("/auth/forgot-password", { email: "other@example.test" })
    const token = emails.sendPasswordReset.mock.calls[0][2]
    expect((await post(`/auth/reset-password/${token}`, { password: "short1" })).status).toBe(400)
    expect((await post(`/auth/reset-password/${token}`, { password: "brand-new-pass-1" })).status).toBe(200)
    expect(find(IDS.otherPatient).password).toBe("brand-new-pass-1")
    expect((await post(`/auth/reset-password/${token}`, { password: "brand-new-pass-2" })).status).toBe(401)
  })
})
