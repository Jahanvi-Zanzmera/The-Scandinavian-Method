import Head from "next/head"
import React from "react"

import NotFound from "@/views/auth/NotFound"

const RootPage = () => {
  return (
    <>
      <Head>
        <title>Page not found - The Scandinavian Method</title>
      </Head>
      <NotFound />
    </>
  )
}

export default RootPage
