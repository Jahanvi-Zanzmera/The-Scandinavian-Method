import React, { useCallback } from "react"

import { getFirstQuestion, submitAnswer } from "@/api/questionnaire"
import { useSession } from "@/contexts/SessionContext"
import { ROUTES } from "@/libs/constants"
import Questionnaire from "@/views/onboarding/Questionnaire"

const OnboardingPatient = () => {
  const { token } = useSession()
  const loadFirstQuestion = useCallback(async () => (await getFirstQuestion(token))?.data, [token])

  return (
    <Questionnaire
      loadFirstQuestion={loadFirstQuestion}
      previousPage={ROUTES.HOME}
      submitAnswer={(questionId, answer) => submitAnswer(questionId, answer, token)}
    />
  )
}

export default OnboardingPatient
