import React, { useState } from "react"
import { useForm } from "react-hook-form"

import SubmitButton from "@/components/auth/SubmitButton"
import InputField from "@/components/inputs/InputField"

export type Credentials = {
  email: string
  password: string
}

const REQUIRED = { required: { value: true, message: "** required" } }

const CredentialsForm = ({ onSubmit }: { onSubmit: (credentials: Credentials) => Promise<void> }) => {
  const { handleSubmit, register, formState: { errors } } = useForm<Credentials>()
  const [loading, setLoading] = useState(false)

  const onLogin = async (credentials: Credentials) => {
    setLoading(true)
    await onSubmit(credentials)
    setLoading(false)
  }

  return (
    <form className="grid w-full grid-cols-1 gap-24" onSubmit={handleSubmit(onLogin)}>
      <InputField
        autoComplete="email"
        error={errors.email?.message}
        name="email"
        placeholder="Enter email address"
        register={register}
        title="Email address"
        type="email"
        validations={REQUIRED}
      />
      <InputField
        autoComplete="current-password"
        error={errors.password?.message}
        name="password"
        placeholder="Enter password"
        register={register}
        title="Password"
        type="password"
        validations={REQUIRED}
      />
      <SubmitButton loading={loading} title="Login to account" />
    </form>
  )
}

export default CredentialsForm
