import Head from "next/head"
import React from "react"

import OnboardingPatient from "@/views/onboarding/OnboardingPatient"

const RootPage = () => {
  return (
    <>
      <Head>
        <title>Onboarding - The Scandinavian Method</title>
      </Head>
      <OnboardingPatient />
    </>
  )
}

export default RootPage
