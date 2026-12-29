const DAY_MS = 24 * 60 * 60 * 1000

/** Days after the start at which a patient can repeat the assessment. */
export const CHECKPOINTS = [30, 60, 90] as const
export type CheckpointDays = typeof CHECKPOINTS[number]

/** The first moment at which the API accepts the progress assessment, or null before the program has started. */
export const checkpointOpensAt = (startDate: string | undefined, days: CheckpointDays): Date | null => {
  if (!startDate) return null
  const start = new Date(startDate)
  start.setUTCHours(0, 0, 0, 0)
  return new Date(start.getTime() + (days + 1) * DAY_MS)
}

export const isCheckpointOpen = (startDate: string | undefined, days: CheckpointDays, now = new Date()): boolean => {
  const opensAt = checkpointOpensAt(startDate, days)
  return opensAt !== null && opensAt <= now
}
