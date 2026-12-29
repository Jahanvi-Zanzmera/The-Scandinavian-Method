import { checkpointOpensAt, isCheckpointOpen } from "@/domain/checkpoints"

const START = "2024-01-01T15:30:00.000Z"

it("opens the checkpoint on the day after the period", () => {
  expect(checkpointOpensAt(START, 30)?.toISOString()).toBe("2024-02-01T00:00:00.000Z")
  expect(isCheckpointOpen(START, 30, new Date("2024-01-31T23:59:59.000Z"))).toBe(false)
  expect(isCheckpointOpen(START, 30, new Date("2024-02-01T00:00:00.000Z"))).toBe(true)
})

it("stays closed before the program has started", () => {
  expect(checkpointOpensAt(undefined, 60)).toBeNull()
  expect(isCheckpointOpen(undefined, 60)).toBe(false)
})
