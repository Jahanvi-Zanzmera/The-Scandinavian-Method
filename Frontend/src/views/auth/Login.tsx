import { useRouter } from "next/router"
import React from "react"

import { login } from "@/api/auth"
import AuthLayout from "@/components/auth/AuthLayout"
import AuthLink from "@/components/auth/AuthLink"
import CredentialsForm, { Credentials } from "@/components/auth/CredentialsForm"
import { useSession } from "@/contexts/SessionContext"
import { ROUTES } from "@/libs/constants"
import { UserInterface } from "@/libs/interfaces"

const landingPage = ({ role, isPaid }: UserInterface) => {
  if (role === "admin") return ROUTES.ADMIN.BASE
  return isPaid ? ROUTES.DASHBOARD.PROFILE : ROUTES.HOME_AFTER_LOGIN
}

const Login = () => {
  const router = useRouter()
  const { startSession } = useSession()

  const onLogin = async (credentials: Credentials) => {
    const result = await login(credentials)
    if (!result) return
    const { user, token } = result.data
    startSession(user, token)
    await router.push(landingPage(user))
  }

  return (
    <AuthLayout
      links={
        <>
          <AuthLink href={ROUTES.REGISTER} label="Create an account" question="New user?" />
          <AuthLink href={ROUTES.FORGOT_PASSWORD} label="Reset it" question="Forgot your password?" />
        </>
      }
      title="Welcome back!"
    >
      <CredentialsForm onSubmit={onLogin} />
    </AuthLayout>
  )
}

export default Login
