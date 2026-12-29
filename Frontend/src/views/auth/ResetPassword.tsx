import { useRouter } from "next/router"
import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"

import { resetPassword } from "@/api/auth"
import AuthLayout from "@/components/auth/AuthLayout"
import AuthLink from "@/components/auth/AuthLink"
import NewPasswordFields, { NewPassword } from "@/components/auth/NewPasswordFields"
import SubmitButton from "@/components/auth/SubmitButton"
import { ROUTES } from "@/libs/constants"

const ResetPassword = () => {
  const router = useRouter()
  const { handleSubmit, register, getValues, formState: { errors } } = useForm<NewPassword>()
  const [loading, setLoading] = useState(false)

  const onSubmit = async ({ password }: NewPassword) => {
    setLoading(true)
    const result = await resetPassword(password, String(router.query.token))
    setLoading(false)
    if (!result) return
    toast.success("Password Reset Successfully")
    await router.push(ROUTES.LOGOUT)
  }

  return (
    <AuthLayout
      links={<AuthLink href={ROUTES.LOGIN} label="Login" question="Already have an account?" />}
      title="Reset password"
    >
      <form className="grid w-[360px] max-w-full grid-cols-1 gap-20 sm:gap-24" onSubmit={handleSubmit(onSubmit)}>
        <NewPasswordFields errors={errors} getValues={getValues} register={register} />
        <SubmitButton loading={loading} title="Save new password" />
      </form>
    </AuthLayout>
  )
}

export default ResetPassword
