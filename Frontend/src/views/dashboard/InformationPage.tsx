import React, { useEffect, useState } from "react"

import { InformationApi } from "@/api/information"
import Nav from "@/components/nav/Nav"
import RichText from "@/components/RichText"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { LinkInterface } from "@/libs/interfaces"
import Loader from "@/views/Loader"

interface InformationPageProps {
  api: InformationApi
  title: string
  links: LinkInterface[]
}

const InformationPage = ({ api, title, links }: InformationPageProps) => {
  const { token } = useSession()
  const [information, setInformation] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setInformation((await api.retrieve(token))?.data?.information ?? "")
      setLoading(false)
    }
    void load()
  }, [api, token])

  return (
    <>
      <Nav cols={links.length} title={title} toggles={links} />
      <WrapperDashboard>
        {loading ? (
          <Loader />
        ) : (
          <RichText className="stressInfoTable grid w-full grid-cols-1 gap-32 sm:gap-48 sm:p-10 md:p-20" html={information} />
        )}
      </WrapperDashboard>
    </>
  )
}

export default InformationPage
