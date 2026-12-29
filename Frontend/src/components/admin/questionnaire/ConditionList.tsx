import React from "react"
import { HiPlusCircle } from "react-icons/hi"

import ConditionEditor from "@/components/admin/questionnaire/ConditionEditor"
import { addCondition, ConditionInterface, findFreeOptions } from "@/domain/conditions"
import { TitleInterface } from "@/libs/interfaces"

interface ConditionListProps {
  conditions: ConditionInterface[]
  /** The answer options of the question. */
  options: string[]
  /** Questions that a condition can lead to. */
  questions: TitleInterface[]
  onChange: (update: (conditions: ConditionInterface[]) => ConditionInterface[]) => void
}

/** Edits the conditional logic of a question. */
const ConditionList = ({ conditions, options, questions, onChange }: ConditionListProps) => (
  <>
    {conditions.length > 0 && (
      <div className="-mb-36 flex w-full rounded-8 rounded-b-1 bg-blue p-20 font-bold text-white">Conditional Logic</div>
    )}
    {conditions.map((condition) => (
      <ConditionEditor
        key={condition.id}
        condition={condition}
        options={findFreeOptions(options, conditions)}
        questions={questions}
        onChange={(changes) => onChange((current) => current.map((item) => (item.id === condition.id ? { ...item, ...changes } : item)))}
        onRemove={() => onChange((current) => current.filter(({ id }) => id !== condition.id))}
      />
    ))}
    <button
      className="mx-30 flex items-center justify-center rounded-8 border-1 border-dashed border-blue bg-white p-10 text-blue"
      onClick={() => onChange(addCondition)}
    >
      <HiPlusCircle className="text-24" /> &nbsp; Add Conditional Logic
    </button>
  </>
)

export default ConditionList
