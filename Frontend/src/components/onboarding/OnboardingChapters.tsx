import React from "react"
import { MdCheck } from "react-icons/md"

import IconBody from "@/public/img/body.svg"
import IconExercise from "@/public/img/exercise.svg"
import IconMind from "@/public/img/mind.svg"
import IconNutrition from "@/public/img/nutrition.svg"

const CHAPTERS = [
  { title: "Body", Icon: IconBody },
  { title: "Mind", Icon: IconMind },
  { title: "Exercise", Icon: IconExercise },
  { title: "Nutrition", Icon: IconNutrition }
]
const LAST_CHAPTER = CHAPTERS.length - 1

const chapterColor = (index: number, active: number) => {
  if (index > active) return "bg-grey-light"
  return index === active ? "bg-blue" : "bg-blue-light"
}

/** Progress through the sections of the questionnaire. Unknown sections count as the last one. */
const OnboardingChapters = ({ section }: { section: string }) => {
  const index = CHAPTERS.findIndex(({ title }) => title === section)
  const active = index < 0 ? LAST_CHAPTER : index

  return (
    <div className="mb-20 flex w-full justify-center">
      <div className="relative flex w-[650px] items-center justify-between">
        <div className="absolute top-15 left-0 h-2 w-full p-2">
          <div className="absolute top-0 left-0 h-full w-full bg-grey-light"></div>
          <div className="absolute top-0 left-0 h-full bg-blue-light" style={{ width: `${(active * 100) / LAST_CHAPTER}%` }}></div>
        </div>
        {CHAPTERS.map(({ title, Icon }, position) => (
          <div key={title} className="relative w-32">
            <div className={`flex h-32 w-32 items-center justify-center rounded-full ${chapterColor(position, active)}`}>
              <div className={`h-14 w-14 ${active >= position ? "first:text-white" : "first:text-grey-med-2"}`}>
                {active <= position ? <Icon className="w-14 fill-current" /> : <MdCheck className="text-14 text-white" />}
              </div>
            </div>
            {active === position && (
              <div className="absolute top-34 left-[50%] w-auto translate-x-[-50%] transform text-14 text-blue">{title}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default OnboardingChapters
