import React, { ReactNode, useState } from "react"
import { FieldValues, Path, RegisterOptions, UseFormRegister } from "react-hook-form"
import { HiEye, HiEyeOff } from "react-icons/hi"

interface InputFieldProps<T extends FieldValues> {
  name: Path<T>
  title: string
  placeholder: string
  register: UseFormRegister<T>
  validations?: RegisterOptions<T, Path<T>>
  defaultValue?: string
  type?: "text" | "email" | "password"
  autoComplete?: string
  error?: string
  children?: ReactNode
}

const InputField = <T extends FieldValues>(props: InputFieldProps<T>) => {
  const { name, title, placeholder, register, validations, defaultValue, type = "text", autoComplete, error, children } = props
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === "password"
  const Icon = showPassword ? HiEye : HiEyeOff

  return (
    <div className="grid w-full grid-cols-1 gap-8">
      <label className="text-16 text-grey-dark" htmlFor={name}>{title}</label>
      <div className="relative w-full">
        <input
          className={`placeholder-theme-grey-med-2 flex h-56 w-full appearance-none items-center rounded-8 border-1 px-18 text-16 text-grey-dark placeholder:text-grey-med-2 focus:border-blue-500 focus:outline-none ${
            isPassword ? "pr-76" : ""
          } ${error ? "border-red bg-rose-50" : "border-grey-med-2"}`}
          id={name}
          {...register(name, validations)}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          placeholder={placeholder}
          type={showPassword ? "text" : type}
        />
        {isPassword && (
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-0 right-0 flex h-56 w-56 items-center justify-center"
            type="button"
            onClick={() => setShowPassword(!showPassword)}
          >
            <Icon aria-hidden="true" className="text-18 text-gray-400" />
          </button>
        )}
      </div>
      <p className="mt-1 ml-1 h-5 text-sm text-red">{error}</p>
      {children}
    </div>
  )
}

export default InputField
