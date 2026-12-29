import Head from "next/head"
import React from "react"

import { nutritionInformation } from "@/api/information"
import { ADMIN_NUTRITION_LINKS } from "@/libs/navigation"
import AdminInformation from "@/views/admin/AdminInformation"

const RootPage = () => (
  <>
    <Head>
      <title>Admin nutrition information - The Scandinavian Method</title>
    </Head>
    <AdminInformation api={nutritionInformation} links={ADMIN_NUTRITION_LINKS} title="Nutrition information" />
  </>
)

export default RootPage
