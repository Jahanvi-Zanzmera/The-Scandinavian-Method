export const ENVIRONMENT = process.env.NEXT_PUBLIC_ENV ?? ""
export const SERVER = process.env.NEXT_PUBLIC_SERVER ?? ""
export const STRIPE_KEY = process.env.NEXT_PUBLIC_STRIPE_KEY ?? ""

export const ROUTES = {
  ADMIN: {
    BASE: "/admin",
    EXERCISES: {
      INFORMATION: "/admin/exercises/information",
      GENERAL: "/admin/exercises/general",
      POSTURAL: "/admin/exercises/postural"
    },
    LOGIN: "/admin/login",
    NUTRITION: {
      EXAMPLES: "/admin/nutrition/examples",
      INFORMATION: "/admin/nutrition/information"
    },
    STATISTICS: "/admin/statistics",
    STRESS: "/admin/stress",
    QUESTIONNAIRE: "/admin/Questionnaire"
  },
  ASSESSMENT: "/assessment",
  DASHBOARD: {
    BASE: "/dashboard",
    EXERCISES: {
      GENERAL: "/dashboard/exercises/general",
      POSTURAL: "/dashboard/exercises/postural",
      INFORMATION: "/dashboard/exercises/Information",
      GENERAL_AND_POSTURAL: "/dashboard/exercises/dayexerciselist"
    },
    NUTRITION: {
      EXAMPLES: "/dashboard/nutrition/examples",
      INFORMATION: "/dashboard/nutrition/information"
    },
    PROFILE: "/dashboard/profile",
    STRESS: "/dashboard/stress"
  },
  EMAIL: {
    VERIFICATION: "/email/verification",
    LOGIN_VERIFICATION: "/email/login"
  },
  FORGOT_PASSWORD: "/forgot-password",
  HOME: "/",
  HOME_AFTER_LOGIN: "/home",
  LOGIN: "/login",
  LOGOUT: "/logout",
  ONBOARDING: {
    BASE: "/onboarding",
    THANKYOU: "/onboarding/thankYou"
  },
  PAYMENT: "/payment",
  REGISTER: "/register",
  REPORT: "/report"
}

/** `lax` keeps the session cookies out of requests started by other sites. */
export const COOKIE = {
  path: "/",
  sameSite: "lax",
  secure: true
} as const
