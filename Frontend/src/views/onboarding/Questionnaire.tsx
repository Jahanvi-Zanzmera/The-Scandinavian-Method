import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"

import { ApiResponse } from "@/api/client"
import OnboardingContent from "@/components/onboarding/OnboardingContent"
import OnboardingTop from "@/components/onboarding/OnboardingTop"
import QuestionForm from "@/components/questionnaire/QuestionForm"
import WrapperPage from "@/components/wrapper/WrapperPage"
import { ROUTES } from "@/libs/constants"
import { QuestionInterface } from "@/libs/interfaces"
import QuestionnaireImage from "@/public/img/questionnaire.svg"
import Loader from "@/views/Loader"

interface QuestionnaireProps {
  loadFirstQuestion: () => Promise<QuestionInterface | undefined>
  submitAnswer: (questionId: string, answer: string) => Promise<ApiResponse<{ nextQuestion?: QuestionInterface } | undefined> | undefined>
  previousPage: string
}

/** Runs an assessment from its first question to the end. */
const Questionnaire = ({ loadFirstQuestion, submitAnswer, previousPage }: QuestionnaireProps) => {
  const router = useRouter()
  const [question, setQuestion] = useState<QuestionInterface>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setQuestion(await loadFirstQuestion())
      setLoading(false)
    }
    void load()
  }, [loadFirstQuestion])

  const onSubmit = async (answer: string) => {
    if (!question) return
    setLoading(true)
    const result = await submitAnswer(question._id, answer)
    if (result?.data?.nextQuestion) setQuestion(result.data.nextQuestion)
    else if (result) await router.push(ROUTES.ONBOARDING.THANKYOU)
    setLoading(false)
  }

  const renderContent = () => {
    if (loading) return <Loader />
    if (question) return <QuestionForm question={question} onSubmit={onSubmit} />
    return (
      <OnboardingContent>
        <div className="flex h-full w-full flex-col items-center justify-center gap-16 px-20 text-gray-600">
          <QuestionnaireImage className="w-screen md:w-auto" />
          <div className="mt-40 text-32 font-bold">No questions found</div>
        </div>
      </OnboardingContent>
    )
  }

  return (
    <WrapperPage>
      <div className="flex h-full w-full flex-col gap-30 sm:gap-40 md:gap-60">
        <OnboardingTop handler={() => router.push(previousPage)} />
        {renderContent()}
      </div>
    </WrapperPage>
  )
}

export default Questionnaire
