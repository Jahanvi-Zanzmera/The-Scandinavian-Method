import { useRouter } from "next/router"
import React, { useCallback } from "react"

import { startProgressAssessment, submitProgressAnswer } from "@/api/questionnaire"
import { useSession } from "@/contexts/SessionContext"
import { ROUTES } from "@/libs/constants"
import Loader from "@/views/Loader"
import Questionnaire from "@/views/onboarding/Questionnaire"

const AssessmentPatient = () => {
  const router = useRouter()
  const { token } = useSession()
  const days = String(router.query.days ?? "")
  const loadFirstQuestion = useCallback(async () => (await startProgressAssessment(days, token))?.data?.nextQuestion, [days, token])

  // The query is empty until the page has loaded in the browser
  if (!router.isReady) return <Loader />
  return (
    <Questionnaire
      loadFirstQuestion={loadFirstQuestion}
      previousPage={ROUTES.DASHBOARD.PROFILE}
      submitAnswer={(questionId, answer) => submitProgressAnswer(days, questionId, answer, token)}
    />
  )
}

export default AssessmentPatient
