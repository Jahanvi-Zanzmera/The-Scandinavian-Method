import React from "react"
import { FieldErrors, UseFormGetValues, UseFormRegister } from "react-hook-form"

import PasswordRules from "@/components/auth/PasswordRules"
import InputField from "@/components/inputs/InputField"
import { isValidPassword } from "@/libs/passwords"

export type NewPassword = {
  password: string
  confirmPassword: string
}

interface NewPasswordFieldsProps {
  register: UseFormRegister<NewPassword>
  getValues: UseFormGetValues<NewPassword>
  errors: FieldErrors<NewPassword>
}

/** Password and confirmation. A form with more fields passes its own `useForm` results. */
const NewPasswordFields = ({ register, getValues, errors }: NewPasswordFieldsProps) => (
  <>
    <InputField
      autoComplete="new-password"
      error={errors.password?.message}
      name="password"
      placeholder="Enter password"
      register={register}
      title="Password"
      type="password"
      validations={{ required: "** required", validate: (value) => isValidPassword(value) || "** invalid password" }}
    >
      <PasswordRules />
    </InputField>
    <InputField
      autoComplete="new-password"
      error={errors.confirmPassword?.message}
      name="confirmPassword"
      placeholder="Confirm password"
      register={register}
      title="Confirm Password"
      type="password"
      validations={{ required: "** required", validate: (value) => value === getValues("password") || "** password doesn't match" }}
    />
  </>
)

export default NewPasswordFields
