import { useRouter } from "next/router"
import React, { useCallback, useEffect, useState } from "react"

import { getProgram, setExerciseStatus } from "@/api/exercises"
import ExercisesContent from "@/components/exercises/ExercisesContent"
import ExercisesDay from "@/components/exercises/ExercisesDay"
import ProgressBar from "@/components/exercises/ProgressBar"
import Nav from "@/components/nav/Nav"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { calculateProgress, flattenProgram, selectDay } from "@/domain/program"
import { ExerciseCategoryTitle, ExerciseStatusInterface, ProgramInterface } from "@/libs/interfaces"
import { PATIENT_EXERCISE_LINKS } from "@/libs/navigation"
import Loader from "@/views/Loader"

/** The program of one exercise category. */
const ExerciseProgram = ({ category, title }: { category: ExerciseCategoryTitle, title: string }) => {
  const { token } = useSession()
  const { day } = useRouter().query
  const [program, setProgram] = useState<ProgramInterface>()
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setProgram((await getProgram(category, token))?.data)
    setLoading(false)
  }, [category, token])

  useEffect(() => {
    void load()
  }, [load])

  const onStatusChange = async (update: ExerciseStatusInterface) => {
    if (!program) return
    await setExerciseStatus(program._id, category, update, token)
    await load()
  }

  const days = selectDay(flattenProgram(program?.templates), day)

  return (
    <>
      <Nav cols={PATIENT_EXERCISE_LINKS.length} title="Exercise" toggles={PATIENT_EXERCISE_LINKS} />
      <WrapperDashboard>
        <ExercisesContent title={title}>
          {loading ? (
            <Loader />
          ) : (
            <>
              <ProgressBar progress={calculateProgress(days)} />
              <ExercisesDay days={days} showCompleted={day !== undefined} onStatusChange={onStatusChange} />
            </>
          )}
        </ExercisesContent>
      </WrapperDashboard>
    </>
  )
}

export default ExerciseProgram
