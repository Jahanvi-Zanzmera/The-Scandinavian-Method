import { ROUTES } from "@/libs/constants"
import { LinkInterface } from "@/libs/interfaces"

const { ADMIN, DASHBOARD } = ROUTES

export const PATIENT_EXERCISE_LINKS: LinkInterface[] = [
  { title: "Information", link: DASHBOARD.EXERCISES.INFORMATION },
  { title: "General", link: DASHBOARD.EXERCISES.GENERAL },
  { title: "Posture", link: DASHBOARD.EXERCISES.POSTURAL }
]

export const PATIENT_NUTRITION_LINKS: LinkInterface[] = [
  { title: "Examples", link: DASHBOARD.NUTRITION.EXAMPLES },
  { title: "Information", link: DASHBOARD.NUTRITION.INFORMATION }
]

export const ADMIN_EXERCISE_LINKS: LinkInterface[] = [
  { title: "Information", link: ADMIN.EXERCISES.INFORMATION },
  { title: "General", link: ADMIN.EXERCISES.GENERAL },
  { title: "Postural", link: ADMIN.EXERCISES.POSTURAL }
]

export const ADMIN_NUTRITION_LINKS: LinkInterface[] = [
  { title: "Information", link: ADMIN.NUTRITION.INFORMATION },
  { title: "Examples", link: ADMIN.NUTRITION.EXAMPLES }
]
