import Head from "next/head"
import React from "react"

import EmailVerification from "@/views/auth/EmailVerification"

const RootPage = () => {
  return (
    <>
      <Head>
        <title>Email verification - The Scandinavian Method</title>
      </Head>
      <EmailVerification />
    </>
  )
}

export default RootPage
