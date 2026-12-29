import Head from "next/head"
import React from "react"

import Login from "@/views/auth/Login"

const RootPage = () => (
  <>
    <Head>
      <title>Login - The Scandinavian Method</title>
    </Head>
    <Login />
  </>
)

export default RootPage
