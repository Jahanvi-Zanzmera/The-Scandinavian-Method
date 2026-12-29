import Head from "next/head"
import React from "react"

import { exerciseInformation } from "@/api/information"
import { ADMIN_EXERCISE_LINKS } from "@/libs/navigation"
import AdminInformation from "@/views/admin/AdminInformation"

const RootPage = () => (
  <>
    <Head>
      <title>Admin Exercise information - The Scandinavian Method</title>
    </Head>
    <AdminInformation api={exerciseInformation} links={ADMIN_EXERCISE_LINKS} title="Exercises information" />
  </>
)

export default RootPage
