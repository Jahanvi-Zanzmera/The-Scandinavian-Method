import React, { useState } from "react"
import { HiPlusCircle } from "react-icons/hi"
import { RiDeleteBin6Line } from "react-icons/ri"
import { toast } from "react-toastify"

import { createQuestion, updateQuestion } from "@/api/questionnaire"
import AdminButton from "@/components/admin/general/AdminButton"
import AdminButtonLoading from "@/components/admin/general/AdminButtonLoading"
import AdminCheckbox from "@/components/admin/general/AdminCheckbox"
import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminInput from "@/components/admin/general/AdminInput"
import AdminTextArea from "@/components/admin/general/AdminTextArea"
import AdminTextEditor from "@/components/admin/general/AdminTextEditor"
import ConditionList from "@/components/admin/questionnaire/ConditionList"
import ImagePicker from "@/components/admin/questionnaire/ImagePicker"
import { useSession } from "@/contexts/SessionContext"
import { areConditionsComplete, ConditionInterface } from "@/domain/conditions"
import { AdminQuestionInterface, TitleInterface } from "@/libs/interfaces"

const QUESTION_TYPES = ["User Select", "User Enter"]
const USER_ENTER = "User Enter"

interface QuestionEditorProps {
  question?: AdminQuestionInterface
  questions: TitleInterface[]
  categories: string[]
  onClose: () => void
  onSaved: () => void
}

const QuestionEditor = ({ question, questions, categories, onClose, onSaved }: QuestionEditorProps) => {
  const { token } = useSession()
  const [category, setCategory] = useState(question?.sectionName ?? "")
  const [questionType, setQuestionType] = useState(question?.questionType ?? "")
  const [title, setTitle] = useState(question?.title ?? "")
  const [description, setDescription] = useState(question?.description ?? "")
  const [options, setOptions] = useState(question?.options.length ? question.options : [""])
  const [conditions, setConditions] = useState<ConditionInterface[]>(question?.queryBlock ?? [])
  // Existing images stay as they are unless new ones are uploaded
  const [hasNewImages, setHasNewImages] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [loading, setLoading] = useState(false)

  const otherQuestions = questions.filter(({ _id }) => _id !== question?._id)

  const onTypeChange = (type: string) => {
    setQuestionType(type)
    if (type === USER_ENTER) setOptions([""])
  }

  const replaceOption = (index: number, value: string) =>
    setOptions(options.map((option, position) => (position === index ? value : option)))

  const findProblem = () => {
    if (!category) return "Please Select category."
    if (!questionType) return "Please Select question type."
    if (!title) return "Please Add title."
    if (hasNewImages && images.length === 0) return "Please Select image."
    if (!areConditionsComplete(conditions)) return "Please enter conditional logic."
    return null
  }

  const onSave = async () => {
    const problem = findProblem()
    if (problem) return toast.error(problem)

    const data = new FormData()
    data.append("sectionName", category)
    data.append("questionType", questionType)
    data.append("title", title)
    data.append("description", description)
    data.append("options", JSON.stringify(options))
    data.append("queryBlock", JSON.stringify(conditions))
    data.append("imageRequired", String(hasNewImages))
    if (hasNewImages) images.forEach((image, index) => data.append(`image_${index}`, image))

    setLoading(true)
    const result = question ? await updateQuestion(question._id, data, token) : await createQuestion(data, token)
    setLoading(false)
    if (!result) return
    toast.success(result.message)
    onSaved()
  }

  return (
    <div className="flex flex-col gap-32 p-20 pb-80 md:p-50">
      <div className="flex flex-col gap-32 md:flex-row">
        <div className="flex flex-col gap-10 md:w-1/2">
          <div className="w-full text-16 text-grey-med">Category</div>
          <AdminDropdown handler={setCategory} options={categories} placeholder="Select category" value={category} />
        </div>
        <div className="flex flex-col gap-10 md:w-1/2">
          <div className="w-full text-16 text-grey-med">Question Type</div>
          <AdminDropdown handler={onTypeChange} options={QUESTION_TYPES} placeholder="Select type" value={questionType} />
        </div>
      </div>
      <AdminTextEditor handler={setTitle} height="200px" placeholder="Question" title="Title" value={title} />
      <AdminTextArea handler={setDescription} placeholder="Type here" title="Description" value={description} />

      {options.map((option, index) => (
        <div key={index} className="flex flex-row items-end gap-10">
          <AdminInput
            handler={(value) => replaceOption(index, value)}
            placeholder={`Option ${index + 1}`}
            title={questionType === USER_ENTER ? "Option Title" : "Options"}
            value={option}
          />
          {options.length > 1 && (
            <button aria-label="Remove option" onClick={() => setOptions(options.filter((_option, position) => position !== index))}>
              <RiDeleteBin6Line className="mb-15 text-24 text-red" />
            </button>
          )}
        </div>
      ))}
      {questionType !== USER_ENTER && (
        <button className="flex max-w-max items-center gap-6 text-blue" onClick={() => setOptions([...options, ""])}>
          <span className="underline">Add Option</span> <HiPlusCircle className="text-24" />
        </button>
      )}

      <AdminCheckbox handler={setHasNewImages} title="Add Image" value={hasNewImages} />
      {hasNewImages && <ImagePicker images={images} onChange={setImages} />}

      <ConditionList conditions={conditions} options={options} questions={otherQuestions} onChange={setConditions} />

      <div className="flex gap-30">
        {loading ? (
          <AdminButtonLoading />
        ) : (
          <>
            <AdminButton handler={onSave} title={question ? "Update Question" : "Add Question"} variant="primary" />
            <AdminButton handler={onClose} title="Cancel" />
          </>
        )}
      </div>
    </div>
  )
}

export default QuestionEditor
