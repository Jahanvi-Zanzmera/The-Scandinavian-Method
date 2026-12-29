import React from "react"

import Video from "@/components/media/Video"
import StressBox from "@/components/stress/StressBox"
import { tagTitle } from "@/libs/helpers"
import { ExerciseStatusInterface, ProgramDayWithWeek, ProgramExerciseInterface } from "@/libs/interfaces"

const ExerciseCard = ({ exercise, onToggle }: { exercise: ProgramExerciseInterface, onToggle: () => void }) => (
  <div className="mx-20">
    {exercise.video && <Video src={exercise.video} />}
    <div className="mt-5 grid w-full grid-cols-1 gap-8">
      <div className="w-full text-20 font-bold text-grey-dark sm:text-24 md:text-32">{exercise.title}</div>
      <div className="w-full text-14 text-grey-med">{exercise.description}</div>
      <div className="flex w-full items-center justify-start gap-8">
        {exercise.tag?.map((tag, index) => (
          <div key={index} className="flex h-28 items-center rounded-4 bg-blue-light px-8 text-14 capitalize text-white">
            {tagTitle(tag)}
          </div>
        ))}
      </div>
      <div className="my-10">
        <button
          className={`tr flex h-56 w-full items-center justify-center rounded-8 font-semibold hover:bg-blue hover:text-white ${
            exercise.isComplete ? "border-2 border-grey-light text-grey-dark" : "bg-blue-dark text-white"
          }`}
          onClick={onToggle}
        >
          {exercise.isComplete ? "Mark as uncompleted" : "Mark as completed"}
        </button>
      </div>
    </div>
  </div>
)

interface ExercisesDayProps {
  days: ProgramDayWithWeek[]
  /** Completed exercises stay visible when a single day is opened from the calendar. */
  showCompleted: boolean
  onStatusChange: (update: ExerciseStatusInterface) => void
}

const ExercisesDay = ({ days, showCompleted, onStatusChange }: ExercisesDayProps) => {
  const visibleDays = days
    .map((day) => ({ ...day, exercise: day.exercise.filter(({ isComplete }) => showCompleted || !isComplete) }))
    .filter((day) => day.exercise.length > 0)

  return (
    <div className="grid w-full grid-cols-1 gap-16 xl:gap-24">
      {visibleDays.map(({ day, weekId, exercise: exercises }) => (
        <div key={`${weekId}-${day}`} className="ml-40 mt-16">
          <StressBox title={`${day} Exercise`}>
            {exercises.map((exercise) => (
              <ExerciseCard
                key={exercise._id}
                exercise={exercise}
                onToggle={() => onStatusChange({ exerciseId: exercise._id, day, weekId, status: !exercise.isComplete })}
              />
            ))}
          </StressBox>
        </div>
      ))}
    </div>
  )
}

export default ExercisesDay
