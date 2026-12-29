import React, { useEffect, useState } from "react"

import { getRevenue, getStatistics } from "@/api/dashboard"
import AdminDashboardCard from "@/components/admin/dashboard/AdminDashboardCard"
import NavAdmin from "@/components/nav/NavAdmin"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { conversionRate, RevenuePeriod, revenuePeriod } from "@/domain/statistics"
import { formatAmount } from "@/libs/helpers"
import { OptionInterface } from "@/libs/interfaces"
import Loader from "@/views/Loader"

const PERIODS: OptionInterface<RevenuePeriod>[] = [
  { label: "This month", value: "month" },
  { label: "Last month", value: "last-month" },
  { label: "Last 6 months", value: "last-6-months" },
  { label: "Last 12 months", value: "last-12-months" }
]

const loadRevenue = async (period: RevenuePeriod, token: string) => {
  const { startTime, endTime } = revenuePeriod(period)
  return (await getRevenue(startTime, endTime, token))?.data ?? 0
}

const HEADING = "w-full text-24 font-bold text-grey-dark sm:text-32 md:text-40"

const AdminDashboard = () => {
  const { token } = useSession()
  const [users, setUsers] = useState({ total: 0, paid: 0 })
  const [yearRevenue, setYearRevenue] = useState(0)
  const [periodRevenue, setPeriodRevenue] = useState(0)
  const [period, setPeriod] = useState(PERIODS[0])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [statistics, revenue] = await Promise.all([getStatistics(token), loadRevenue("this-year", token)])
      if (statistics) setUsers({ total: statistics.data.totalUserCount, paid: statistics.data.totalPaidUserCount.length })
      setYearRevenue(revenue)
      setLoading(false)
    }
    void load()
  }, [token])

  useEffect(() => {
    let isCurrent = true
    const load = async () => {
      const revenue = await loadRevenue(period.value, token)
      if (isCurrent) setPeriodRevenue(revenue)
    }
    void load()
    return () => { isCurrent = false }
  }, [period, token])

  return (
    <>
      <NavAdmin title="Dashboard" />
      <WrapperDashboard>
        {loading ? (
          <Loader />
        ) : (
          <div className="grid w-full grid-cols-1 gap-30 sm:gap-40 sm:p-10 md:gap-50 md:p-20 lg:gap-64">
            <div className="grid w-full grid-cols-1 gap-20 sm:gap-24">
              <div className={HEADING}>Statistics</div>
              <div className="grid w-full grid-cols-1 gap-16 sm:gap-24 lg:grid-cols-3">
                <AdminDashboardCard text="Total user count" title={users.total} />
                <AdminDashboardCard text="Paid users" title={users.paid} />
                <AdminDashboardCard text="Conversion" title={`${conversionRate(users.paid, users.total)}%`} />
              </div>
            </div>
            <div className="grid w-full grid-cols-1 gap-20 sm:gap-24">
              <div className={HEADING}>Revenue</div>
              <div className="grid w-full grid-cols-1 gap-16 sm:gap-24 lg:grid-cols-2">
                <AdminDashboardCard text="Total Revenue This Year" title={`$${formatAmount(yearRevenue)}`} />
                <AdminDashboardCard
                  options={PERIODS}
                  text="Monthly Revenue"
                  title={`$${formatAmount(periodRevenue)}`}
                  value={period}
                  onSelect={setPeriod}
                />
              </div>
            </div>
          </div>
        )}
      </WrapperDashboard>
    </>
  )
}

export default AdminDashboard
