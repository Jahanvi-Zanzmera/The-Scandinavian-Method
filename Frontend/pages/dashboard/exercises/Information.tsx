import Head from "next/head"
import React from "react"

import { exerciseInformation } from "@/api/information"
import { PATIENT_EXERCISE_LINKS } from "@/libs/navigation"
import InformationPage from "@/views/dashboard/InformationPage"

const RootPage = () => (
  <>
    <Head>
      <title>Exercise information - The Scandinavian Method</title>
    </Head>
    <InformationPage api={exerciseInformation} links={PATIENT_EXERCISE_LINKS} title="Exercises information" />
  </>
)

export default RootPage
