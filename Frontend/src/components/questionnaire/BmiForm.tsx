import React, { useState } from "react"
import { toast } from "react-toastify"

import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminInput from "@/components/admin/general/AdminInput"
import ContinueButton from "@/components/questionnaire/ContinueButton"
import { BMI_UNITS, calculateBmi } from "@/domain/bmi"

/** Asks for body measurements and submits them together with the calculated result. */
const BmiForm = ({ onSubmit }: { onSubmit: (answer: string) => void }) => {
  const [unit, setUnit] = useState("")
  const [height, setHeight] = useState("")
  const [weight, setWeight] = useState("")

  const onContinue = () => {
    if (!unit) return toast.error("please select measurement unit")
    if (!(Number(weight) > 0) || !(Number(height) > 0)) return toast.error("please fill out all the fields")
    onSubmit(JSON.stringify(calculateBmi(unit, height, weight)))
  }

  return (
    <>
      <div className="flex w-full flex-col items-center gap-20">
        <div className="w-full text-16 text-grey-med">Select Measurement Units</div>
        <AdminDropdown handler={setUnit} options={BMI_UNITS} value={unit} />
        <div className="flex flex-row gap-20">
          <AdminInput handler={setHeight} title="Height" type="number" value={height} />
          <AdminInput handler={setWeight} title="Weight" type="number" value={weight} />
        </div>
      </div>
      <ContinueButton onClick={onContinue} />
    </>
  )
}

export default BmiForm
