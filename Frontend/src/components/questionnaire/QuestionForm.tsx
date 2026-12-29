import React, { useState } from "react"
import { toast } from "react-toastify"

import AdminInput from "@/components/admin/general/AdminInput"
import ImageGallery from "@/components/gallery/ImageGallery"
import OnboardingChapters from "@/components/onboarding/OnboardingChapters"
import OnboardingContent from "@/components/onboarding/OnboardingContent"
import BmiForm from "@/components/questionnaire/BmiForm"
import ContinueButton from "@/components/questionnaire/ContinueButton"
import RichText from "@/components/RichText"
import { isBmiQuestion } from "@/domain/bmi"
import { QuestionInterface } from "@/libs/interfaces"

const HEADING = "text-dark mt-16 w-full break-words text-32 font-bold leading-[100%] text-grey-dark-1 sm:text-42 md:text-56"

const isYesNo = (options: string[]) =>
  options.length === 2 && options.every((option) => ["yes", "no"].includes(option.toLowerCase()))

interface AnswerProps {
  options: string[]
  onSubmit: (answer: string) => void
}

const YesNoAnswer = ({ options, onSubmit }: AnswerProps) => (
  <div className="flex w-full items-center justify-center gap-18 sm:gap-30">
    {options.map((option) => (
      <button
        key={option}
        className={`flex h-48 w-full max-w-full items-center justify-center rounded-8 text-16 font-semibold text-white sm:w-[156px] ${
          option.toLowerCase() === "no" ? "bg-red" : "bg-blue"
        }`}
        onClick={() => onSubmit(option)}
      >
        {option}
      </button>
    ))}
  </div>
)

const SelectAnswer = ({ options, onSubmit }: AnswerProps) => {
  const [answer, setAnswer] = useState("")
  return (
    <>
      <div className="flex w-full flex-wrap items-center justify-between gap-10 sm:justify-center sm:gap-30">
        {options.map((option) => (
          <button
            key={option}
            className={`flex h-40 max-w-full items-center justify-center rounded-8 border-1 px-14 text-14 sm:h-48 sm:px-18 sm:text-16 ${
              answer === option ? "border-blue bg-blue text-white" : "border-grey-light bg-white text-grey-med"
            }`}
            onClick={() => setAnswer(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <ContinueButton onClick={() => (answer ? onSubmit(answer) : toast.error("please enter an answer"))} />
    </>
  )
}

const TextAnswer = ({ options, onSubmit }: AnswerProps) => {
  const [answer, setAnswer] = useState("")
  return (
    <>
      <div className="flex w-full items-center justify-center gap-18 sm:w-auto sm:gap-30">
        {options.map((option) => (
          <AdminInput key={option} handler={setAnswer} placeholder={option || "Enter your answer"} title={option} value={answer} />
        ))}
      </div>
      <ContinueButton onClick={() => (answer ? onSubmit(answer) : toast.error("please enter an answer"))} />
    </>
  )
}

const selectAnswerForm = ({ title, questionType, options }: QuestionInterface) => {
  if (questionType !== "User Enter") return isYesNo(options) ? YesNoAnswer : SelectAnswer
  return isBmiQuestion(title) ? BmiForm : TextAnswer
}

/** Shows one question with the form that fits its type. */
const QuestionForm = ({ question, onSubmit }: { question: QuestionInterface, onSubmit: (answer: string) => void }) => {
  const AnswerForm = selectAnswerForm(question)
  return (
    <OnboardingContent>
      <OnboardingChapters section={question.sectionName} />
      <RichText className={`mb-30 flex-grow ${HEADING}`} html={question.title} />
      {question.imageUrl && question.imageUrl.length > 0 && <ImageGallery imageUrls={question.imageUrl} />}
      {question.description && <RichText className={HEADING} html={question.description} />}
      {/* The key resets the form for every question */}
      <AnswerForm key={question._id} options={question.options} onSubmit={onSubmit} />
    </OnboardingContent>
  )
}

export default QuestionForm
