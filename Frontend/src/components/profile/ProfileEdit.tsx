import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { MdKeyboardArrowLeft } from "react-icons/md"
import { toast } from "react-toastify"

import { forgotPassword } from "@/api/auth"
import { updateUser } from "@/api/dashboard"
import AdminButtonLoading from "@/components/admin/general/AdminButtonLoading"
import InputField from "@/components/inputs/InputField"
import SelectField from "@/components/inputs/SelectField"
import { useSession } from "@/contexts/SessionContext"
import { getAgeOptions } from "@/libs/helpers"
import { UserInterface } from "@/libs/interfaces"

type ProfileFormFields = {
  firstName: string
  lastName: string
  age: string
}

const BUTTON = "tr h-56 w-full rounded-8 bg-blue-dark text-16 font-semibold text-white hover:bg-blue"
const REQUIRED = { required: { value: true, message: "** required" } }

interface ProfileEditProps {
  user: UserInterface
  onClose: () => void
  onSaved: () => void
}

const ProfileEdit = ({ user, onClose, onSaved }: ProfileEditProps) => {
  const { token } = useSession()
  const [loading, setLoading] = useState(false)
  const { handleSubmit, register, formState: { errors } } = useForm<ProfileFormFields>()

  const onSave = async (data: ProfileFormFields) => {
    setLoading(true)
    const result = await updateUser(user._id, data, token)
    setLoading(false)
    if (!result) return
    toast.success(result.message)
    onSaved()
    onClose()
  }

  /** The password is changed through a link that is sent by email. */
  const onChangePassword = async () => {
    const result = await forgotPassword(user.email)
    if (result) toast.success(result.message)
  }

  return (
    <>
      <button className="mb-4 flex items-center gap-2 text-gray-700" onClick={onClose}>
        <MdKeyboardArrowLeft className="text-2xl" />
        <div className="text-lg font-semibold">Back</div>
      </button>
      <div className="flex min-h-screen w-full justify-center bg-gray-100 p-4">
        <div className="w-full max-w-lg space-y-6 rounded-lg bg-white p-48 shadow-lg">
          <form className="space-y-6" onSubmit={handleSubmit(onSave)}>
            <InputField
              defaultValue={user.firstName}
              error={errors.firstName?.message}
              name="firstName"
              placeholder="Enter first name"
              register={register}
              title="First Name"
              validations={REQUIRED}
            />
            <InputField
              defaultValue={user.lastName}
              error={errors.lastName?.message}
              name="lastName"
              placeholder="Enter last name"
              register={register}
              title="Last Name"
              validations={REQUIRED}
            />
            <SelectField
              defaultValue={user.age?.toString()}
              error={errors.age?.message}
              name="age"
              options={getAgeOptions(16, 100)}
              register={register}
              title="Age"
              validations={REQUIRED}
            />
            {loading ? (
              <AdminButtonLoading />
            ) : (
              <div className="pt-12">
                <button className={`${BUTTON} text-center`} type="submit">Save</button>
              </div>
            )}
          </form>
          <button className={BUTTON} onClick={onChangePassword}>Change password</button>
        </div>
      </div>
    </>
  )
}

export default ProfileEdit
