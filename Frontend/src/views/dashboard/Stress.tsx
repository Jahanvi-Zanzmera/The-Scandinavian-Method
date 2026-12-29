import Image from "next/image"
import React, { useEffect, useState } from "react"

import { searchStress } from "@/api/stress"
import Video from "@/components/media/Video"
import Nav from "@/components/nav/Nav"
import RichText from "@/components/RichText"
import StressBox from "@/components/stress/StressBox"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { unique } from "@/libs/helpers"
import { StressDetailInterface } from "@/libs/interfaces"
import Loading from "@/public/img/loading.svg"

const VISIBLE_STEP = 9

const StressDetail = ({ detail }: { detail: StressDetailInterface }) => (
  <div className="mb-4 rounded-lg border bg-white p-14 shadow-md">
    <h3 className="mb-2 text-lg font-bold">{detail.title}</h3>
    {detail.image && (
      <div className="relative h-48 w-full">
        <Image alt={detail.title} className="rounded-lg object-cover" src={detail.image} fill />
      </div>
    )}
    {detail.video && <Video src={detail.video} />}
    <RichText className="mt-2 text-sm text-gray-700" html={detail.description} />
  </div>
)

const Stress = () => {
  const { token } = useSession()
  const [details, setDetails] = useState<StressDetailInterface[]>([])
  const [loading, setLoading] = useState(true)
  const [visibleCount, setVisibleCount] = useState(VISIBLE_STEP)

  useEffect(() => {
    const load = async () => {
      setDetails((await searchStress({ pageNo: 1, perPage: 100 }, token))?.data ?? [])
      setLoading(false)
    }
    void load()
  }, [token])

  const categories = unique(details.map(({ categoryName }) => categoryName))

  return (
    <>
      <Nav title="Stress management" />
      <WrapperDashboard>
        {loading ? (
          <div className="flex h-[50vh] items-center justify-center">
            <Loading className="h-40 w-40 animate-spin" />
          </div>
        ) : (
          <div className="flex w-full justify-center sm:py-20">
            <div className="grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
              {categories.slice(0, visibleCount).map((category) => (
                <StressBox key={category} title={category}>
                  {details
                    .filter(({ categoryName }) => categoryName === category)
                    .map((detail) => <StressDetail key={detail._id} detail={detail} />)}
                </StressBox>
              ))}
              {visibleCount < categories.length && (
                <button className="mt-4 self-center text-blue-500" onClick={() => setVisibleCount(visibleCount + VISIBLE_STEP)}>
                  Show more
                </button>
              )}
            </div>
          </div>
        )}
      </WrapperDashboard>
    </>
  )
}

export default Stress
