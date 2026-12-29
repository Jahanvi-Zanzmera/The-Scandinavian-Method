import Head from "next/head"
import React from "react"

import AdminExercises from "@/views/admin/exercises/AdminExercises"

const RootPage = () => (
  <>
    <Head>
      <title>Admin general exercises - The Scandinavian Method</title>
    </Head>
    <AdminExercises key="General" categoryTitle="General" />
  </>
)

export default RootPage
