import React, { useState } from "react"
import { toast } from "react-toastify"

import { addStress, updateStress } from "@/api/stress"
import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminField from "@/components/admin/general/AdminField"
import AdminFormActions from "@/components/admin/general/AdminFormActions"
import AdminInput from "@/components/admin/general/AdminInput"
import AdminTextEditor from "@/components/admin/general/AdminTextEditor"
import MediaField, { appendMedia, Media } from "@/components/upload/MediaField"
import { useSession } from "@/contexts/SessionContext"
import { UploadType } from "@/libs/enums"
import { CategoryInterface, StressDetailInterface } from "@/libs/interfaces"

interface StressFormProps {
  detail?: StressDetailInterface
  categories: CategoryInterface[]
  onAddCategory: (name: string) => void
  onClose: () => void
  onSaved: () => void
}

const StressForm = ({ detail, categories, onAddCategory, onClose, onSaved }: StressFormProps) => {
  const { token } = useSession()
  const [categoryName, setCategoryName] = useState(detail?.categoryName ?? "")
  const [title, setTitle] = useState(detail?.title ?? "")
  const [description, setDescription] = useState(detail?.description ?? "")
  const [image, setImage] = useState<Media>(detail?.image ?? null)
  const [video, setVideo] = useState<Media>(detail?.video ?? null)
  const [loading, setLoading] = useState(false)

  const onSave = async () => {
    const category = categories.find((item) => item.categoryName === categoryName)
    if (!category || !title || !description) return toast.error("Please fill all the details.")

    const data = new FormData()
    data.append("title", title)
    data.append("description", description)
    data.append("categoryName", categoryName)
    data.append("categoryId", category._id)
    appendMedia(data, "image", image)
    appendMedia(data, "video", video)

    setLoading(true)
    const result = detail ? await updateStress(category._id, detail._id, data, token) : await addStress(category._id, data, token)
    setLoading(false)
    if (!result) return
    toast.success(result.message)
    onSaved()
  }

  return (
    <div className="grid grid-cols-1 gap-24 pb-100 md:m-40">
      <AdminField addPlaceholder="Enter Category" title="Category" onAdd={onAddCategory}>
        <AdminDropdown handler={setCategoryName} options={categories.map((item) => item.categoryName)} value={categoryName} />
      </AdminField>
      <AdminInput handler={setTitle} title="Title" value={title} />
      <MediaField title="Upload image (optional)" type={UploadType.Image} value={image} onChange={setImage} />
      <AdminTextEditor handler={setDescription} height="150px" title="Description" value={description} />
      <MediaField title="Upload video (optional)" type={UploadType.Video} value={video} onChange={setVideo} />
      <AdminFormActions loading={loading} onCancel={onClose} onSave={onSave} />
    </div>
  )
}

export default StressForm
