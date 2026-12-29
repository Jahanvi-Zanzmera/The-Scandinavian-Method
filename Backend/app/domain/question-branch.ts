/** One answer branch of a question, configured by an admin. */
export interface QuestionBranch {
  selectedOption?: string
  nextQuestion?: string
  reportBlock?: string
  [setting: string]: unknown
}
