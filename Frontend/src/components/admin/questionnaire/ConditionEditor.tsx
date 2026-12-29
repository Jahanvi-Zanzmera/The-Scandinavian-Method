import React, { useEffect, useState } from "react"
import { RiDeleteBin6Line } from "react-icons/ri"

import { listExercisesByTag, listExerciseTags } from "@/api/exercises"
import AdminCheckbox from "@/components/admin/general/AdminCheckbox"
import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminDropdownWithSearch from "@/components/admin/general/AdminDropdownWithSearch"
import AdminInput from "@/components/admin/general/AdminInput"
import AdminTextArea from "@/components/admin/general/AdminTextArea"
import { useSession } from "@/contexts/SessionContext"
import { ConditionInterface } from "@/domain/conditions"
import { TitleInterface } from "@/libs/interfaces"

const EXERCISES = ["General", "Postural"]
const RANDOM = "Random"
const MANUAL = "Manual"

const NO_EXERCISES = { exerciseList: [], exerciseListText: [], exerciseCount: 0 }

const Field = ({ title, children }: { title: string, children: React.ReactNode }) => (
  <div className="flex w-full flex-col gap-10">
    <div className="w-full text-16 text-grey-med">{title}</div>
    {children}
  </div>
)

interface EditorProps {
  condition: ConditionInterface
  onChange: (changes: Partial<ConditionInterface>) => void
}

const ExerciseSelection = ({ condition, onChange }: EditorProps) => {
  const { token } = useSession()
  const { exercise, exerciseType, exerciseTag, exerciseListText, exerciseCount } = condition
  const [tags, setTags] = useState<TitleInterface[]>([])
  const [exercises, setExercises] = useState<TitleInterface[]>([])
  const tagId = tags.find(({ title }) => title === exerciseTag)?._id

  useEffect(() => {
    if (!exercise) return
    const load = async () => setTags((await listExerciseTags(exercise, token))?.data ?? [])
    void load()
  }, [exercise, token])

  useEffect(() => {
    if (!tagId) return
    const load = async () => setExercises((await listExercisesByTag(tagId, token))?.data ?? [])
    void load()
  }, [tagId, token])

  const onExerciseSelect = (title: string) => {
    const selected = exercises.find((item) => item.title === title)
    if (selected) onChange({ exerciseListText: title, exerciseList: [selected._id] })
  }

  return (
    <div className="flex w-full flex-col gap-20 md:flex-row">
      <Field title="Exercises">
        <AdminDropdown
          handler={(value) => onChange({ exercise: value, exerciseTag: "", ...NO_EXERCISES })}
          options={EXERCISES}
          placeholder="Select exercise"
          value={exercise}
        />
      </Field>
      {exercise && (
        <Field title="Exercise Type">
          <AdminDropdown
            handler={(value) => onChange({ exerciseType: value, exerciseTag: "", ...NO_EXERCISES })}
            options={[RANDOM, MANUAL]}
            placeholder="Select exercise type"
            value={exerciseType}
          />
        </Field>
      )}
      {exerciseType === MANUAL && (
        <Field title={exercise === "General" ? "Exercise Level" : "Exercise Tags"}>
          <AdminDropdown
            handler={(value) => onChange({ exerciseTag: value, ...NO_EXERCISES })}
            options={tags.map(({ title }) => title)}
            placeholder="Select exercise type"
            value={exerciseTag}
          />
        </Field>
      )}
      {exerciseTag && (
        <Field title="Exercise">
          <AdminDropdown
            handler={onExerciseSelect}
            options={exercises.map(({ title }) => title)}
            placeholder="Select exercise type"
            values={[exerciseListText].flat()}
          />
        </Field>
      )}
      {exerciseType === RANDOM && (
        <AdminInput
          handler={(value) => onChange({ exerciseCount: value })}
          placeholder="Exercises count"
          title="How many exercises you want per day"
          type="number"
          value={String(exerciseCount)}
        />
      )}
    </div>
  )
}

interface ConditionEditorProps extends EditorProps {
  /** Answer options that no other condition uses. */
  options: string[]
  questions: TitleInterface[]
  onRemove: () => void
}

/** Edits what happens after one answer: next question, report text and exercises. */
const ConditionEditor = ({ condition, options, questions, onChange, onRemove }: ConditionEditorProps) => {
  const onNextQuestion = (title: string) => {
    const next = questions.find((question) => question.title === title)
    if (next) onChange({ nextQuestionText: title, nextQuestion: next._id })
  }

  return (
    <div className="relative flex flex-col gap-20 rounded-8 border-1 border-grey-light bg-white p-20">
      <button aria-label="Remove condition" className="absolute right-20 top-15" onClick={onRemove}>
        <RiDeleteBin6Line className="text-24 text-red" />
      </button>
      <div className="flex w-full gap-30">
        <Field title="If">
          <AdminDropdown
            handler={(selectedOption) => onChange({ selectedOption })}
            options={options}
            placeholder="True"
            value={condition.selectedOption}
          />
        </Field>
        <Field title="Then">
          <AdminDropdown handler={(action) => onChange({ action })} options={["Jump"]} placeholder="Jump" value={condition.action} />
        </Field>
      </div>
      <div className="md:w-1/2">
        <Field title="Next Question">
          <AdminDropdownWithSearch
            handler={onNextQuestion}
            options={questions.map(({ title }) => title)}
            placeholder="select"
            value={condition.nextQuestionText}
          />
        </Field>
      </div>
      <AdminCheckbox handler={(isReportBlock) => onChange({ isReportBlock })} title="Add report block" value={condition.isReportBlock} />
      {condition.isReportBlock && (
        <AdminTextArea
          handler={(reportBlock) => onChange({ reportBlock })}
          placeholder="Description"
          title=""
          value={condition.reportBlock ?? ""}
        />
      )}
      <AdminCheckbox handler={(isExercise) => onChange({ isExercise })} title="Add Exercise" value={condition.isExercise} />
      {condition.isExercise && <ExerciseSelection condition={condition} onChange={onChange} />}
    </div>
  )
}

export default ConditionEditor
