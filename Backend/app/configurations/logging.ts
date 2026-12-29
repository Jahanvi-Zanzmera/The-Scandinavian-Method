type Level = "info" | "warn" | "error"

const log = (level: Level) => (namespace: string, message: string) => {
  // The logger is the only place that may write to the console.
  // eslint-disable-next-line no-console
  console[level](`[${new Date().toISOString()}] [${level.toUpperCase()}] [${namespace}] ${message}`)
}

export default { info: log("info"), warn: log("warn"), error: log("error") }
