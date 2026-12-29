import Head from "next/head"
import React from "react"

import Profile from "@/views/dashboard/Profile"

const RootPage = () => {
  return (
    <>
      <Head>
        <title>Profile - The Scandinavian Method</title>
      </Head>
      <Profile />
    </>
  )
}

export default RootPage
