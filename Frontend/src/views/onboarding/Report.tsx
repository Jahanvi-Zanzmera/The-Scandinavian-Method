import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"

import { getReport } from "@/api/billing"
import OnboardingDone from "@/components/onboarding/OnboardingDone"
import OnboardingTop from "@/components/onboarding/OnboardingTop"
import WrapperPage from "@/components/wrapper/WrapperPage"
import { useSession } from "@/contexts/SessionContext"
import { ROUTES } from "@/libs/constants"
import { ReportEntryInterface } from "@/libs/interfaces"
import Loader from "@/views/Loader"

const PAYMENT_CHECK_MS = 3000
const MAX_PAYMENT_CHECKS = 10

/** Shown after the payment. Stripe confirms payments in the background, so the payment state is checked a few times. */
const Report = () => {
  const router = useRouter()
  const { token, refreshUser } = useSession()
  const [entries, setEntries] = useState<ReportEntryInterface[]>()

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let isActive = true

    const load = async (checks: number) => {
      const report = (await getReport(token))?.data
      if (!isActive) return
      setEntries(report?.reports ?? [])
      if (report?.user.isPaid) refreshUser(report.user)
      else if (report && checks < MAX_PAYMENT_CHECKS) timer = setTimeout(() => void load(checks + 1), PAYMENT_CHECK_MS)
    }
    void load(1)

    return () => {
      isActive = false
      clearTimeout(timer)
    }
  }, [token, refreshUser])

  return (
    <WrapperPage>
      <div className="flex h-full w-full flex-col gap-30 sm:gap-40 md:gap-60">
        <OnboardingTop handler={() => router.push(ROUTES.HOME)} />
        {entries ? (
          <div className="w-full flex-grow overflow-hidden sm:flex-grow-0 sm:rounded-10 sm:bg-white sm:p-30 md:p-40 lg:p-60">
            <OnboardingDone entries={entries} />
          </div>
        ) : (
          <Loader />
        )}
      </div>
    </WrapperPage>
  )
}

export default Report
