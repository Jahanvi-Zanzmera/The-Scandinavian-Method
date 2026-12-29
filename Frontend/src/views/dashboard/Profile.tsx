import Link from "next/link"
import React, { useCallback, useEffect, useState } from "react"

import { getUser } from "@/api/dashboard"
import Nav from "@/components/nav/Nav"
import ProfileCalendar from "@/components/profile/ProfileCalendar"
import ProfileEdit from "@/components/profile/ProfileEdit"
import ProfileReport from "@/components/profile/ProfileReport"
import { bmiRows } from "@/components/reports/bmiRows"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { CheckpointDays, checkpointOpensAt, CHECKPOINTS, isCheckpointOpen } from "@/domain/checkpoints"
import { ROUTES } from "@/libs/constants"
import { UserInterface } from "@/libs/interfaces"
import Loader from "@/views/Loader"

const TABS: Array<{ title: string, days?: CheckpointDays }> = [
  { title: "Calendar" },
  { title: "Report 1" },
  ...CHECKPOINTS.map((days, index) => ({ title: `Report ${index + 2}`, days }))
]

const CheckpointReport = ({ days, startDate }: { days: CheckpointDays, startDate?: string }) => {
  if (isCheckpointOpen(startDate, days)) return <ProfileReport days={days} />
  const opensAt = checkpointOpensAt(startDate, days)
  return (
    <p className="text-center">
      {opensAt
        ? `You will be able to generate the new report after ${opensAt.toLocaleDateString()}`
        : "You will be able to generate the new report after you have started the program."}
    </p>
  )
}

const ProfileSummary = ({ user, onEdit }: { user?: UserInterface, onEdit: () => void }) => (
  <div className="grid w-full grid-cols-1 gap-20 sm:gap-24">
    <div className="grid w-full grid-cols-[1fr,auto] items-center gap-20 sm:gap-24">
      <div className="grid w-full grid-cols-1 gap-2">
        <div className="w-full truncate overflow-ellipsis text-24 font-bold text-grey-dark sm:text-32">
          {user?.firstName}&nbsp;{user?.lastName}
        </div>
        <div className="w-full text-14 text-grey-med sm:text-16">{user?.age} years old</div>
      </div>
      <div className="flex h-44 items-center rounded-4 bg-blue-light px-20 text-16 font-bold text-white sm:h-48 sm:text-18">Stage 1</div>
    </div>
    <div className="w-full truncate overflow-ellipsis text-grey-dark">
      <p className="text-18 font-bold">User BMI</p>
      {bmiRows(user?.bmiData).map(([label, value]) => (
        <p key={label} className="text-15 mt-4 font-medium">
          {label}&nbsp; = &nbsp;
          <span className="font-normal text-grey-med">{value}</span>
        </p>
      ))}
    </div>
    <button
      className="tr flex h-48 w-full items-center justify-center rounded-8 border-1 border-grey-med text-16 font-medium text-grey-dark hover:bg-white"
      onClick={onEdit}
    >
      Edit profile
    </button>
  </div>
)

const Profile = () => {
  const { token, user: sessionUser } = useSession()
  const [user, setUser] = useState<UserInterface>()
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [active, setActive] = useState(TABS[0])
  const userId = sessionUser?.id

  const load = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setUser((await getUser(userId, token))?.data)
    setLoading(false)
  }, [userId, token])

  useEffect(() => {
    void load()
  }, [load])

  const renderTab = () => {
    if (active.title === "Calendar") return <ProfileCalendar />
    if (!active.days) return <ProfileReport />
    return <CheckpointReport key={active.days} days={active.days} startDate={user?.exerciseStartDate} />
  }

  return (
    <>
      <Nav side={<Link className="text-18 font-bold text-white" href={ROUTES.LOGOUT}>Logout</Link>} title="Profile" />
      <WrapperDashboard>
        {isEditing && user ? (
          <ProfileEdit user={user} onClose={() => setIsEditing(false)} onSaved={load} />
        ) : (
          <div className="grid w-full grid-cols-1 items-start gap-40 sm:p-20 md:gap-50 lg:p-30 xl:grid-cols-2">
            {loading ? (
              <Loader />
            ) : (
              <>
                <ProfileSummary user={user} onEdit={() => setIsEditing(true)} />
                <div className="grid w-full grid-cols-1 gap-20 sm:gap-30 md:gap-40">
                  <div className="item-center flex w-full justify-start gap-20 border-b-1 border-grey-light sm:gap-24">
                    {TABS.map((tab) => (
                      <button
                        key={tab.title}
                        className={`tr -mb-1 border-b-2 pb-8 text-16 font-semibold ${
                          tab === active ? "border-blue text-blue" : "border-transparent text-grey-med"
                        }`}
                        onClick={() => setActive(tab)}
                      >
                        {tab.title}
                      </button>
                    ))}
                  </div>
                  <div className="grid w-full grid-cols-1 gap-24 rounded-16 border-1 border-grey-light bg-white p-24">{renderTab()}</div>
                </div>
              </>
            )}
          </div>
        )}
      </WrapperDashboard>
    </>
  )
}

export default Profile
