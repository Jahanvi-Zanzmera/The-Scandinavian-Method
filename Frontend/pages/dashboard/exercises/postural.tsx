import Head from "next/head"
import React from "react"

import ExerciseProgram from "@/views/dashboard/ExerciseProgram"

const RootPage = () => (
  <>
    <Head>
      <title>Postural exercises - The Scandinavian Method</title>
    </Head>
    <ExerciseProgram category="Postural" title="Catch-ups" />
  </>
)

export default RootPage
