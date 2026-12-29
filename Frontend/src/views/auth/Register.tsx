import { useRouter } from "next/router"
import React, { useState } from "react"
import { useForm, UseFormGetValues, UseFormRegister } from "react-hook-form"
import { toast } from "react-toastify"

import { registerPatient } from "@/api/auth"
import AuthLayout from "@/components/auth/AuthLayout"
import AuthLink from "@/components/auth/AuthLink"
import NewPasswordFields, { NewPassword } from "@/components/auth/NewPasswordFields"
import SubmitButton from "@/components/auth/SubmitButton"
import InputField from "@/components/inputs/InputField"
import SelectField from "@/components/inputs/SelectField"
import { ROUTES } from "@/libs/constants"
import { getAgeOptions } from "@/libs/helpers"

type RegisterFormFields = NewPassword & {
  firstName: string
  lastName: string
  age: string
  email: string
}

const REQUIRED = { required: "** required" }

const Register = () => {
  const router = useRouter()
  const { handleSubmit, register, getValues, formState: { errors } } = useForm<RegisterFormFields>()
  const [loading, setLoading] = useState(false)

  const onRegister = async ({ firstName, lastName, age, email, password }: RegisterFormFields) => {
    setLoading(true)
    const result = await registerPatient({ firstName, lastName, age, email, password })
    setLoading(false)
    if (!result) return
    toast.success(result.data.message)
    await router.push(ROUTES.LOGIN)
  }

  return (
    <AuthLayout
      links={<AuthLink href={ROUTES.LOGIN} label="Log in" question="Existing user?" />}
      title={<>Welcome to <br /> The Scandinavian Method</>}
    >
      <form className="grid w-full grid-cols-1 gap-24" onSubmit={handleSubmit(onRegister)}>
        <InputField
          error={errors.firstName?.message}
          name="firstName"
          placeholder="Enter first name"
          register={register}
          title="First Name"
          validations={REQUIRED}
        />
        <InputField
          error={errors.lastName?.message}
          name="lastName"
          placeholder="Enter last name"
          register={register}
          title="Last Name"
          validations={REQUIRED}
        />
        <SelectField
          error={errors.age?.message}
          name="age"
          options={getAgeOptions(16, 100)}
          register={register}
          title="Age"
          validations={REQUIRED}
        />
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
        {/* The registration form has every field that the password fields use */}
        <NewPasswordFields
          errors={errors}
          getValues={getValues as unknown as UseFormGetValues<NewPassword>}
          register={register as unknown as UseFormRegister<NewPassword>}
        />
        <SubmitButton loading={loading} title="Create account" />
      </form>
    </AuthLayout>
  )
}

export default Register
