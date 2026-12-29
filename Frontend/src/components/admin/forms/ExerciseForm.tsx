import React, { useState } from "react"
import { toast } from "react-toastify"

import { createExercise, updateExercise } from "@/api/exercises"
import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminField from "@/components/admin/general/AdminField"
import AdminFormActions from "@/components/admin/general/AdminFormActions"
import AdminInput from "@/components/admin/general/AdminInput"
import AdminTextArea from "@/components/admin/general/AdminTextArea"
import MediaField, { appendMedia, Media } from "@/components/upload/MediaField"
import { useSession } from "@/contexts/SessionContext"
import { UploadType } from "@/libs/enums"
import { tagTitle, toggleValue, unique } from "@/libs/helpers"
import { ExerciseCategoryInterface, ExerciseInterface } from "@/libs/interfaces"

/** What the two exercise categories call their fields, and what they allow. */
export interface ExerciseLabels {
  tag: string
  day: string
  hasManyTags: boolean
  hasVideo: boolean
}

interface ExerciseFormProps {
  exercise?: ExerciseInterface
  category: ExerciseCategoryInterface
  days: string[]
  labels: ExerciseLabels
  onAddTag?: (title: string) => void
  onClose: () => void
  onSaved: () => void
}

const ExerciseForm = ({ exercise, category, days, labels, onAddTag, onClose, onSaved }: ExerciseFormProps) => {
  const { token } = useSession()
  const [title, setTitle] = useState(exercise?.title ?? "")
  const [description, setDescription] = useState(exercise?.description ?? "")
  const [selectedDays, setSelectedDays] = useState(exercise?.day ?? [])
  const [newDays, setNewDays] = useState<string[]>([])
  const [selectedTags, setSelectedTags] = useState((exercise?.tag ?? []).map(tagTitle))
  const [video, setVideo] = useState<Media>(exercise?.video ?? null)
  const [loading, setLoading] = useState(false)

  const dayOptions = unique([...days, ...newDays])

  const onAddDay = (day: string) => {
    if (dayOptions.includes(day)) return toast.info(`${labels.day} is already in the list.`)
    setNewDays([...newDays, day])
    toast.success(`${labels.day} added to the list.`)
  }

  const onSave = async () => {
    const tags = category.tags.filter((tag) => selectedTags.includes(tag.title))
    if (selectedDays.length === 0) return toast.error(`Please select a valid ${labels.day}.`)
    if (!title || !description || tags.length === 0) return toast.error("Please fill all the details.")

    const data = new FormData()
    data.append("title", title)
    data.append("description", description)
    data.append("day", JSON.stringify(selectedDays))
    data.append("exerciseCategoryId", category._id)
    data.append("tag", JSON.stringify(tags.map((tag) => tag.title)))
    data.append("tagId", JSON.stringify(tags.map((tag) => tag._id)))
    if (labels.hasVideo) appendMedia(data, "video", video)

    setLoading(true)
    const result = exercise ? await updateExercise(exercise._id, data, token) : await createExercise(data, token)
    setLoading(false)
    if (!result) return
    toast.success(result.message)
    onSaved()
  }

  return (
    <div className="m-20 grid grid-cols-1 gap-24 pb-100 md:m-40">
      <AdminField addPlaceholder="Enter Tag Name" title={labels.tag} onAdd={onAddTag}>
        <AdminDropdown
          handler={(tag) => setSelectedTags(labels.hasManyTags ? toggleValue(selectedTags, tag) : [tag])}
          options={category.tags.map((tag) => tag.title)}
          values={selectedTags}
        />
      </AdminField>
      <AdminField addPlaceholder={`Enter ${labels.day}`} title={labels.day} onAdd={onAddDay}>
        <AdminDropdown handler={(day) => setSelectedDays(toggleValue(selectedDays, day))} options={dayOptions} values={selectedDays} />
      </AdminField>
      <AdminInput handler={setTitle} title="Title" value={title} />
      <AdminTextArea handler={setDescription} title="Description" value={description} />
      {labels.hasVideo && <MediaField title="Upload video" type={UploadType.Video} value={video} onChange={setVideo} />}
      <AdminFormActions loading={loading} onCancel={onClose} onSave={onSave} />
    </div>
  )
}

export default ExerciseForm
