module.exports = {
  testEnvironment: "node",
  // Types are checked by `npm run typecheck`, so the tests only transpile
  transform: { "^.+\\.ts$": ["ts-jest", { tsconfig: "tsconfig.test.json" }] },
  testMatch: ["<rootDir>/tests/**/*.test.ts"],
  setupFiles: ["<rootDir>/tests/support/env.ts"],
  collectCoverageFrom: ["app/**/*.ts", "!app/interfaces/**"]
}
