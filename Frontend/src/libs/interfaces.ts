import { ConditionInterface } from "@/domain/conditions"

export type Role = "admin" | "patient"

/** The part of the user that is kept in the session cookie. */
export interface SessionUser {
  id: string
  role: Role
  isPaid?: boolean
}

export interface BmiData {
  unit: string
  height: string
  weight: string
  BMI: number
  category: string
  text?: string
}

export interface UserInterface {
  _id: string
  age?: number
  email: string
  firstName?: string
  lastName?: string
  isPaid?: boolean
  role: Role
  bmiData?: BmiData
  exerciseStartDate?: string
}

export interface TitleInterface {
  _id: string
  title: string
}

export interface LinkInterface {
  title: string
  link: string
}

export interface LinkNavInterface extends LinkInterface {
  icon: JSX.Element
  dropdown?: LinkInterface[]
}

export interface OptionInterface<T extends string = string> {
  label: string
  value: T
}

export interface SelectOptionInterface {
  title: string
  value: string | number
}

// Exercises and program

export type ExerciseCategoryTitle = "General" | "Postural"

export interface ExerciseInterface {
  _id: string
  title: string
  description: string
  day?: string[]
  tag?: Array<TitleInterface | string>
  video?: string | null
}

export interface ExerciseCategoryInterface extends TitleInterface {
  tags: TitleInterface[]
}

export interface ProgramExerciseInterface extends ExerciseInterface {
  isComplete: boolean
}

export interface ProgramDayInterface {
  day: string
  dayCompleted: boolean
  exercise: ProgramExerciseInterface[]
}

/** A program day that also knows the week it belongs to. */
export interface ProgramDayWithWeek extends ProgramDayInterface {
  weekId: string
}

export interface ProgramWeekInterface {
  _id: string
  week: number
  weekCompleted: boolean
  Exercises: ProgramDayInterface[]
}

export interface ProgramInterface {
  _id: string
  templates: ProgramWeekInterface[]
}

export interface CombinedProgramInterface {
  generalProgramId?: string
  posturalProgramId?: string
  templateForGeneral: ProgramWeekInterface[]
  templateForPostural: ProgramWeekInterface[]
}

export interface ExerciseStatusInterface {
  exerciseId: string
  day: string
  weekId: string
  status: boolean
}

// Content

export interface InformationInterface {
  _id: string
  information: string
}

export interface CategoryInterface {
  _id: string
  categoryName: string
}

export interface MealInterface {
  _id: string
  title: string
  meal: number
  mealType?: string
  ingredients: string
  recipe: string
  nutrition: string
  image?: string | null
  categoryId: string
  categoryName: string
}

export interface StressDetailInterface {
  _id: string
  title: string
  description: string
  image?: string | null
  video?: string | null
  categoryId: string
  categoryName: string
}

// Questionnaire

export interface QuestionInterface {
  _id: string
  sectionName: string
  questionType: string
  title: string
  description: string
  options: string[]
  imageUrl?: string[]
}

export interface AdminQuestionInterface extends QuestionInterface {
  queryBlock?: ConditionInterface[]
}

export interface ReportEntryInterface {
  title: string
  text: string
}

export interface ReportInterface {
  reports: ReportEntryInterface[] | null
  user: UserInterface
}

// Billing and statistics

export interface PriceInterface {
  id: string
  currency: string
  type: "one_time" | "recurring"
  unit_amount: number
  recurring?: { interval: string } | null
}

export interface ProductInterface {
  id: string
  name: string
  active: boolean
  price: PriceInterface | null
}

export interface PaymentIntentInterface {
  id: string
  client_secret: string
}

export interface StatisticsInterface {
  totalUserCount: number
  /** One id per paying user. */
  totalPaidUserCount: string[]
}
