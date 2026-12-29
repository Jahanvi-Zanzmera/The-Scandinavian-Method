module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  setupFiles: ["<rootDir>/tests/support/env.ts"],
  collectCoverageFrom: ["app/**/*.ts", "!app/interfaces/**"]
}
