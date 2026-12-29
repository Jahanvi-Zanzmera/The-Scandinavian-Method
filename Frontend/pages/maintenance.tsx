import Head from "next/head"
import React from "react"

import Maintenance from "@/views/auth/Maintenance"

const RootPage = () => {
  return (
    <>
      <Head>
        <title>Maintenance - The Scandinavian Method</title>
      </Head>
      <Maintenance />
    </>
  )
}

export default RootPage
