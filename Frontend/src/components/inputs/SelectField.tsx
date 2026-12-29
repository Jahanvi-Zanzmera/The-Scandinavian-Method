import React from "react"
import { FieldValues, Path, RegisterOptions, UseFormRegister } from "react-hook-form"

import { SelectOptionInterface } from "@/libs/interfaces"

interface SelectFieldProps<T extends FieldValues> {
  name: Path<T>
  title: string
  options: SelectOptionInterface[]
  register: UseFormRegister<T>
  validations?: RegisterOptions<T, Path<T>>
  defaultValue?: string
  error?: string
}

const SelectField = <T extends FieldValues>(props: SelectFieldProps<T>) => {
  const { name, title, options, register, validations, defaultValue = "", error } = props
  return (
    <div className="my-4">
      <label className="text-16 text-grey-dark" htmlFor={name}>{title}</label>
      <div className="relative mt-8 w-full">
        <select
          className={`placeholder-theme-grey-med-2 flex h-56 w-full cursor-pointer appearance-none items-center rounded-8 border-1 px-18 text-16 text-grey-dark placeholder:text-grey-med-2 ${
            error ? "border-red bg-rose-50" : "border-grey-med-2"
          }`}
          id={name}
          {...register(name, validations)}
          defaultValue={defaultValue}
        >
          <option value="" disabled hidden>Select an Option</option>
          {options.map(({ title: label, value }) => <option key={value} value={value}>{label}</option>)}
        </select>
        <p className="mt-1 ml-1 h-5 text-sm text-red">{error}</p>
      </div>
    </div>
  )
}

export default SelectField
