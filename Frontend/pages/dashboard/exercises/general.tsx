import Head from "next/head"
import React from "react"

import ExerciseProgram from "@/views/dashboard/ExerciseProgram"

const RootPage = () => (
  <>
    <Head>
      <title>General exercises - The Scandinavian Method</title>
    </Head>
    <ExerciseProgram category="General" title="General Exercise" />
  </>
)

export default RootPage
