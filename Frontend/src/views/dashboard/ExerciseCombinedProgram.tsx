import { useRouter } from "next/router"
import React, { useCallback, useEffect, useState } from "react"

import { getCombinedProgram, setExerciseStatus } from "@/api/exercises"
import ExercisesContent from "@/components/exercises/ExercisesContent"
import ExercisesDay from "@/components/exercises/ExercisesDay"
import ProgressBar from "@/components/exercises/ProgressBar"
import Nav from "@/components/nav/Nav"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { calculateProgress, flattenProgram, selectDay } from "@/domain/program"
import { CombinedProgramInterface, ExerciseCategoryTitle, ExerciseStatusInterface } from "@/libs/interfaces"
import { PATIENT_EXERCISE_LINKS } from "@/libs/navigation"

/** General and postural exercises together, usually for one day of the calendar. */
const ExerciseCombinedProgram = () => {
  const { token } = useSession()
  const { day } = useRouter().query
  const [program, setProgram] = useState<CombinedProgramInterface>()

  const load = useCallback(async () => setProgram((await getCombinedProgram(token))?.data), [token])

  useEffect(() => {
    void load()
  }, [load])

  const general = flattenProgram(program?.templateForGeneral)
  const postural = flattenProgram(program?.templateForPostural)

  const sections: Array<{ category: ExerciseCategoryTitle, programId?: string, days: typeof general }> = [
    { category: "General", programId: program?.generalProgramId, days: general },
    { category: "Postural", programId: program?.posturalProgramId, days: postural }
  ]

  const onStatusChange = async (category: ExerciseCategoryTitle, programId: string | undefined, update: ExerciseStatusInterface) => {
    if (!programId) return
    await setExerciseStatus(programId, category, update, token)
    await load()
  }

  return (
    <>
      <Nav cols={PATIENT_EXERCISE_LINKS.length} title="Exercise" toggles={PATIENT_EXERCISE_LINKS} />
      <WrapperDashboard>
        <ExercisesContent title="Completed Exercise">
          <ProgressBar progress={calculateProgress([...general, ...postural])} />
          {sections.map(({ category, programId, days }) => (
            <div key={category} className="mb-10 mt-28">
              <h2 className="text-2xl font-semibold">{category} Exercises</h2>
              <ExercisesDay
                days={selectDay(days, day)}
                showCompleted={day !== undefined}
                onStatusChange={(update) => onStatusChange(category, programId, update)}
              />
            </div>
          ))}
        </ExercisesContent>
      </WrapperDashboard>
    </>
  )
}

export default ExerciseCombinedProgram
