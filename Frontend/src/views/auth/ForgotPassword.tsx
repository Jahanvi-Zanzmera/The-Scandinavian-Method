import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "react-toastify"

import { forgotPassword } from "@/api/auth"
import AuthLayout from "@/components/auth/AuthLayout"
import AuthLink from "@/components/auth/AuthLink"
import SubmitButton from "@/components/auth/SubmitButton"
import InputField from "@/components/inputs/InputField"
import { ROUTES } from "@/libs/constants"

const ForgotPassword = () => {
  const { handleSubmit, register, formState: { errors } } = useForm<{ email: string }>()
  const [loading, setLoading] = useState(false)

  const onSubmit = async ({ email }: { email: string }) => {
    setLoading(true)
    const result = await forgotPassword(email)
    setLoading(false)
    if (result) toast.success(result.message)
  }

  return (
    <AuthLayout
      links={<AuthLink href={ROUTES.LOGIN} label="Login" question="Already have an account?" />}
      title="Forgot password"
    >
      <form className="grid w-full grid-cols-1 gap-24" onSubmit={handleSubmit(onSubmit)}>
        <InputField
          error={errors.email?.message}
          name="email"
          placeholder="Enter email address"
          register={register}
          title="Email address"
          type="email"
          validations={{ required: { value: true, message: "** required" } }}
        />
        <SubmitButton loading={loading} title="Continue" />
      </form>
    </AuthLayout>
  )
}

export default ForgotPassword
