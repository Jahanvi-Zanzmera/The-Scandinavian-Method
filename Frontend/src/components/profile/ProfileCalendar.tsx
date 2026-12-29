import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"

import { getCombinedProgram } from "@/api/exercises"
import ProfileDropdown from "@/components/profile/ProfileDropdown"
import { useSession } from "@/contexts/SessionContext"
import { buildCalendar, CalendarDay, STAGES } from "@/domain/program"
import { ROUTES } from "@/libs/constants"
import { CombinedProgramInterface } from "@/libs/interfaces"

const dayStyle = ({ isDone, isNext }: CalendarDay) => {
  if (isDone) return "border-grey-med bg-grey-med text-white"
  return isNext ? "border-blue-dark bg-white text-grey-med" : "bg-white text-grey-med"
}

const ProfileCalendar = () => {
  const router = useRouter()
  const { token } = useSession()
  const [stage, setStage] = useState(STAGES[0])
  const [program, setProgram] = useState<CombinedProgramInterface>()

  useEffect(() => {
    const load = async () => setProgram((await getCombinedProgram(token))?.data)
    void load()
  }, [token])

  const days = program ? buildCalendar(program.templateForGeneral, program.templateForPostural, stage) : []

  return (
    <>
      <ProfileDropdown handler={setStage} options={STAGES} value={stage} />
      <div className="grid w-full grid-cols-7 gap-12 sm:gap-20">
        {days.map((day) => (
          <div key={day.dayCount} className="relative w-full cursor-pointer pt-[100%]">
            <div
              className={`tr absolute top-0 left-0 flex h-full w-full items-center justify-center rounded-full border-2 text-14 ${dayStyle(day)}`}
              onClick={() => router.push(`${ROUTES.DASHBOARD.EXERCISES.GENERAL_AND_POSTURAL}?day=${day.dayCount}`)}
            >
              {day.dayCount}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export default ProfileCalendar
