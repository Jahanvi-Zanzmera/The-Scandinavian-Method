import { useRouter } from "next/router"
import React from "react"

import { startAdminLogin } from "@/api/auth"
import AuthLayout from "@/components/auth/AuthLayout"
import CredentialsForm, { Credentials } from "@/components/auth/CredentialsForm"
import { ROUTES } from "@/libs/constants"
import { rememberAdminEmail } from "@/libs/pendingAdminLogin"

/** Admins confirm their login through a link that is sent by email. */
const AdminLogin = () => {
  const router = useRouter()

  const onLogin = async (credentials: Credentials) => {
    const result = await startAdminLogin(credentials)
    if (!result) return
    rememberAdminEmail(credentials.email)
    await router.push(ROUTES.EMAIL.LOGIN_VERIFICATION)
  }

  return (
    <AuthLayout title="Welcome back!">
      <CredentialsForm onSubmit={onLogin} />
    </AuthLayout>
  )
}

export default AdminLogin
