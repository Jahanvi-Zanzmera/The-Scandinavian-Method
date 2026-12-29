import Head from "next/head"
import React from "react"

import CheckAuthentication from "@/views/auth/CheckAuthentication"

const RootPage = () => {
  return (
    <>
      <Head>
        <title>Admin Check Authentication - The Scandinavian Method</title>
      </Head>
      <CheckAuthentication />
    </>
  )
}

export default RootPage
