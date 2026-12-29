import { assertValidConfig } from "../../app/configurations/config"
import config from "../../app/configurations/config"
import User from "../../app/models/user.model"
import { containsText, optionalJsonArray, pickStrings, requireNewPassword, requireObjectId, requireString } from "../../app/utils/validation"

describe("input validation", () => {
  it("rejects objects where text is expected", () => {
    expect(() => requireString({ email: { $gt: "" } }, "email")).toThrow("email is invalid")
    expect(() => requireString({}, "email")).toThrow("email is required")
    expect(() => requireObjectId("../../etc")).toThrow()
  })

  it("keeps only the listed fields", () => {
    expect(pickStrings({ firstName: "A", role: "admin" }, ["firstName"])).toEqual({ firstName: "A" })
  })

  it("treats search text literally", () => {
    expect(containsText(".*").test("anything")).toBe(false)
    expect(containsText("a+b").test("A+B")).toBe(true)
  })

  it("checks JSON arrays and passwords", () => {
    expect(optionalJsonArray({ tags: "[1]" }, "tags")).toEqual([1])
    expect(() => optionalJsonArray({ tags: "{" }, "tags")).toThrow()
    expect(() => requireNewPassword({ password: "only-letters" })).toThrow()
  })
})

describe("user documents", () => {
  it("never serialise credentials, tokens or raw answers", () => {
    const user = new User({
      email: "a@example.test", password: "hash", loginSecure: "x", resetPasswordToken: "y",
      google: { id: "1" }, questionnaireAnswers: { q: { answer: "private" } }, firstName: "A"
    })
    expect(Object.keys(JSON.parse(JSON.stringify(user))).sort()).toEqual(["_id", "email", "firstName", "isDeleted", "isVerified"])
  })
})

describe("configuration", () => {
  it("refuses to start with missing settings or a weak secret", () => {
    expect(() => assertValidConfig()).toThrow("MONGO_URL, BUCKET")
    const { secret } = config.jwt
    Object.assign(config.mongo, { url: "mongodb://localhost/test" })
    Object.assign(config.s3, { bucket: "test" })
    config.jwt.secret = "short"
    expect(() => assertValidConfig()).toThrow("JWT_SECRET")
    config.jwt.secret = secret
    expect(() => assertValidConfig()).not.toThrow()
  })
})
