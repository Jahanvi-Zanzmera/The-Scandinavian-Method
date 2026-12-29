import Head from "next/head"
import React from "react"

import AdminExercises from "@/views/admin/exercises/AdminExercises"

const RootPage = () => (
  <>
    <Head>
      <title>Admin postural exercises - The Scandinavian Method</title>
    </Head>
    <AdminExercises key="Postural" categoryTitle="Postural" />
  </>
)

export default RootPage
