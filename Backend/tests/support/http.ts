import { Server } from "http"
import { AddressInfo } from "net"

import express, { Express, Router } from "express"
import jwt from "jsonwebtoken"

import { errorHandler } from "../../app/middleware/error.middleware"

export const IDS = {
  patient: "64b000000000000000000001",
  otherPatient: "64b000000000000000000002",
  unpaidPatient: "64b000000000000000000003",
  admin: "64b0000000000000000000aa"
}

export const tokenFor = (id: string, role: string) =>
  jwt.sign({ id, email: `${role}@example.test`, role }, process.env.JWT_SECRET as string, { expiresIn: "1h" })

export const appWith = (path: string, router: Router): Express => {
  const app = express()
  app.use(express.json())
  app.use(path, router)
  app.use(errorHandler)
  return app
}

export const request = async (app: Express, method: string, path: string, options: { token?: string; body?: unknown; headers?: Record<string, string> } = {}) => {
  const server: Server = await new Promise((resolve) => {
    const listening = app.listen(0, () => resolve(listening))
  })
  try {
    const { port } = server.address() as AddressInfo
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
      method,
      redirect: "manual",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    })
    const raw = await response.text()
    let body: any = raw
    try { body = JSON.parse(raw) } catch { /* not JSON */ }
    return { status: response.status, headers: response.headers, body, raw }
  } finally {
    server.close()
  }
}
