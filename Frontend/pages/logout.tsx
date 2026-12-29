import Head from "next/head"
import React, { useEffect } from "react"

import { useSession } from "@/contexts/SessionContext"
import Login from "@/views/auth/Login"

const RootPage = () => {
  const { logout } = useSession()

  useEffect(() => {
    logout()
    // Only when the page opens: `logout` changes with every navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <Head>
        <title>Logout - The Scandinavian Method</title>
      </Head>
      <Login />
    </>
  )
}

export default RootPage
