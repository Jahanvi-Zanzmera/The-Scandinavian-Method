/** The follow-up of one answer option, as edited by an admin. */
export interface ConditionInterface {
  id: number
  action: string | null
  selectedOption: string | null
  nextQuestion: string | null
  nextQuestionText: string | null
  isReportBlock: boolean
  reportBlock?: string
  isExercise: boolean
  exercise: string | null
  exerciseType: string | null
  exerciseTag: string | null
  exerciseList: string[]
  exerciseListText: string[] | string
  exerciseCount: number | string
}

const emptyCondition = (id: number): ConditionInterface => ({
  id,
  isReportBlock: false,
  isExercise: false,
  selectedOption: null,
  action: null,
  nextQuestionText: null,
  nextQuestion: null,
  exercise: null,
  exerciseType: null,
  exerciseTag: null,
  exerciseList: [],
  exerciseListText: [],
  exerciseCount: 0
})

export const addCondition = (conditions: ConditionInterface[]): ConditionInterface[] =>
  [...conditions, emptyCondition(Math.max(0, ...conditions.map(({ id }) => id)) + 1)]

/** Every condition needs the answer that it belongs to. */
export const areConditionsComplete = (conditions: ConditionInterface[]): boolean =>
  conditions.every(({ selectedOption }) => selectedOption !== null)

/** Each answer option can have one condition. */
export const findFreeOptions = (options: string[], conditions: ConditionInterface[]): string[] =>
  options.filter((option) => !conditions.some(({ selectedOption }) => selectedOption === option))
