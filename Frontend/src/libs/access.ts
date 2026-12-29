import { ROUTES } from "@/libs/constants"
import { SessionUser } from "@/libs/interfaces"

const ONBOARDING_AREA = [ROUTES.ONBOARDING.BASE, ROUTES.PAYMENT, ROUTES.EMAIL.VERIFICATION]
const PATIENT_AREA = [...ONBOARDING_AREA, ROUTES.DASHBOARD.BASE, ROUTES.ASSESSMENT, ROUTES.REPORT]

const isWithin = (pathname: string, areas: string[]) =>
  areas.some((area) => pathname === area || pathname.startsWith(`${area}/`))

/**
 * Decides where a visitor has to go instead of the requested page, or null to continue.
 * This only guides navigation. The API checks every request on its own.
 */
export const resolveRedirect = (pathname: string, user: SessionUser | null): string | null => {
  if (pathname === ROUTES.ADMIN.LOGIN) return null
  if (pathname === ROUTES.HOME) return user ? null : ROUTES.LOGIN

  if (user?.role === "admin") {
    if (isWithin(pathname, ONBOARDING_AREA)) return ROUTES.ADMIN.BASE
    return isWithin(pathname, PATIENT_AREA) ? ROUTES.LOGOUT : null
  }
  if (isWithin(pathname, [ROUTES.ADMIN.BASE])) return ROUTES.LOGOUT
  if (user?.role !== "patient") return isWithin(pathname, PATIENT_AREA) ? ROUTES.LOGOUT : null

  if (user.isPaid === true) return isWithin(pathname, ONBOARDING_AREA) ? ROUTES.DASHBOARD.PROFILE : null
  return isWithin(pathname, [ROUTES.DASHBOARD.BASE]) ? ROUTES.ONBOARDING.BASE : null
}
