import Head from "next/head"
import React from "react"

import { nutritionInformation } from "@/api/information"
import { PATIENT_NUTRITION_LINKS } from "@/libs/navigation"
import InformationPage from "@/views/dashboard/InformationPage"

const RootPage = () => (
  <>
    <Head>
      <title>Nutrition information - The Scandinavian Method</title>
    </Head>
    <InformationPage api={nutritionInformation} links={PATIENT_NUTRITION_LINKS} title="Nutrition" />
  </>
)

export default RootPage
