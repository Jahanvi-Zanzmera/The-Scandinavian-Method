import Link from "next/link"
import React, { useEffect, useState } from "react"

import ReportSections from "@/components/reports/ReportSections"
import { ROUTES } from "@/libs/constants"
import { ReportEntryInterface } from "@/libs/interfaces"
import Loading from "@/public/img/loading.svg"

const STEPS = ["Validating Inputs...", "Matching Data...", "Finalizing..."]
const STEP_MS = 1000

const OnboardingDone = ({ entries }: { entries: ReportEntryInterface[] }) => {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (step >= STEPS.length) return
    const timer = setTimeout(() => setStep(step + 1), STEP_MS)
    return () => clearTimeout(timer)
  }, [step])

  if (step < STEPS.length) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="grid w-full grid-cols-1 gap-16">
          <div className="flex w-full justify-center">
            <Loading className="h-40 w-40 animate-spin" />
          </div>
          <div className="w-full text-center text-grey-med-2">{STEPS[step]}</div>
        </div>
      </div>
    )
  }
  return (
    <div className="w-full">
      <ReportSections entries={entries} />
      <div className="mb-14 w-full text-center font-bold text-blue-dark">
        <Link href={ROUTES.DASHBOARD.PROFILE}>Back to Dashboard</Link>
      </div>
    </div>
  )
}

export default OnboardingDone
