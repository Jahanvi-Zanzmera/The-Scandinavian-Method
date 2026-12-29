import { IDS } from "./http"

export const PASSWORD = "correct-horse-1"

const account = (id: string, email: string, role: string, extra: object = {}) => ({
  _id: id,
  id,
  email,
  role,
  firstName: "Test",
  isVerified: true,
  comparePassword: async (password: string) => password === PASSWORD,
  ...extra
})

/** One account of each kind. Built on every call, because the fake models change their documents. */
export const accounts = () => [
  account(IDS.patient, "patient@example.test", "patient", { isPaid: true }),
  account(IDS.otherPatient, "other@example.test", "patient", { isPaid: true }),
  account(IDS.unpaidPatient, "unpaid@example.test", "patient"),
  account(IDS.admin, "admin@example.test", "admin")
]
