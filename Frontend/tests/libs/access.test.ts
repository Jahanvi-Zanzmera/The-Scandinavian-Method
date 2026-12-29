import { resolveRedirect } from "@/libs/access"
import { SessionUser } from "@/libs/interfaces"

const ADMIN: SessionUser = { id: "1", role: "admin" }
const PAID: SessionUser = { id: "2", role: "patient", isPaid: true }
const UNPAID: SessionUser = { id: "3", role: "patient", isPaid: false }

it.each<[string, string, SessionUser | null, string | null]>([
  ["a visitor", "/", null, "/login"],
  ["a visitor", "/login", null, null],
  ["a visitor", "/dashboard/profile", null, "/logout"],
  ["a visitor", "/admin", null, "/logout"],
  ["a visitor", "/admin/login", null, null],
  ["an admin", "/admin/stress", ADMIN, null],
  ["an admin", "/dashboard/profile", ADMIN, "/logout"],
  ["an admin", "/payment", ADMIN, "/admin"],
  ["a paid patient", "/dashboard/profile", PAID, null],
  ["a paid patient", "/onboarding", PAID, "/dashboard/profile"],
  ["a paid patient", "/admin/stress", PAID, "/logout"],
  ["an unpaid patient", "/dashboard/profile", UNPAID, "/onboarding"],
  ["an unpaid patient", "/payment", UNPAID, null],
  ["a patient without payment state", "/dashboard", { id: "4", role: "patient" }, "/onboarding"],
  ["an unknown role", "/dashboard", { id: "5", role: "other" } as unknown as SessionUser, "/logout"]
])("guides %s who opens %s", (_name, path, user, expected) => {
  expect(resolveRedirect(path, user)).toBe(expected)
})
