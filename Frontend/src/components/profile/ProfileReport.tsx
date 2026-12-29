import { useRouter } from "next/router"
import React, { useEffect, useRef, useState } from "react"
import { toast } from "react-toastify"

import { getReport } from "@/api/billing"
import ReportSections from "@/components/reports/ReportSections"
import { useSession } from "@/contexts/SessionContext"
import { CheckpointDays } from "@/domain/checkpoints"
import { ROUTES } from "@/libs/constants"
import { ReportInterface } from "@/libs/interfaces"
import Loader from "@/views/Loader"

const BUTTON = "tr flex h-48 w-full items-center justify-center rounded-8 bg-blue-dark font-semibold text-white hover:bg-blue"

/** Shows the first report, or the report of a progress assessment when `days` is given. */
const ProfileReport = ({ days }: { days?: CheckpointDays }) => {
  const { token } = useSession()
  const router = useRouter()
  const content = useRef<HTMLDivElement>(null)
  const [report, setReport] = useState<ReportInterface>()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setReport((await getReport(token, days))?.data)
      setLoading(false)
    }
    void load()
  }, [token, days])

  const onDownload = async () => {
    if (!content.current) return
    try {
      // Loaded on demand, because the PDF libraries are large
      const { saveAsPdf } = await import("@/libs/pdf")
      await saveAsPdf(content.current, "Report.pdf")
    } catch {
      toast.error("The report could not be downloaded.")
    }
  }

  if (loading) return <Loader />
  if (days && !report?.reports) {
    return (
      <button className={BUTTON} onClick={() => router.push(`${ROUTES.ASSESSMENT}?days=${days}`)}>
        Click here to generate a report
      </button>
    )
  }
  return (
    <div className="w-full">
      <div ref={content}>
        <ReportSections bmi={report?.user.bmiData} entries={report?.reports ?? []} />
      </div>
      {report?.reports && (
        <button className={BUTTON} onClick={onDownload}>
          Download full report
        </button>
      )}
    </div>
  )
}

export default ProfileReport
