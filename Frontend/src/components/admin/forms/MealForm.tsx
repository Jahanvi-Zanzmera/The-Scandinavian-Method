import React, { useState } from "react"
import { toast } from "react-toastify"

import { addMeal, updateMeal } from "@/api/nutrition"
import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminField from "@/components/admin/general/AdminField"
import AdminFormActions from "@/components/admin/general/AdminFormActions"
import AdminInput from "@/components/admin/general/AdminInput"
import AdminTextEditor from "@/components/admin/general/AdminTextEditor"
import MediaField, { appendMedia, Media } from "@/components/upload/MediaField"
import { useSession } from "@/contexts/SessionContext"
import { UploadType } from "@/libs/enums"
import { unique } from "@/libs/helpers"
import { CategoryInterface, MealInterface } from "@/libs/interfaces"

interface MealFormProps {
  meal?: MealInterface
  categories: CategoryInterface[]
  dietTypes: string[]
  onAddCategory: (name: string) => void
  onClose: () => void
  onSaved: () => void
}

const toFields = (meal?: MealInterface) => ({
  categoryName: meal?.categoryName ?? "",
  meal: meal ? String(meal.meal) : "",
  mealType: meal?.mealType ?? "",
  title: meal?.title ?? "",
  ingredients: meal?.ingredients ?? "",
  recipe: meal?.recipe ?? "",
  nutrition: meal?.nutrition ?? ""
})

const MealForm = ({ meal, categories, dietTypes, onAddCategory, onClose, onSaved }: MealFormProps) => {
  const { token } = useSession()
  const [fields, setFields] = useState(() => toFields(meal))
  const [image, setImage] = useState<Media>(meal?.image ?? null)
  const [loading, setLoading] = useState(false)

  const setField = (name: keyof typeof fields) => (value: string) => setFields((current) => ({ ...current, [name]: value }))

  const onSave = async () => {
    const category = categories.find(({ categoryName }) => categoryName === fields.categoryName)
    if (!category || Object.values(fields).some((value) => !value)) return toast.error("Please enter all fields")

    const data = new FormData()
    Object.entries(fields).forEach(([name, value]) => data.append(name, value))
    data.append("categoryId", category._id)
    appendMedia(data, "image", image)

    setLoading(true)
    const result = meal ? await updateMeal(category._id, meal._id, data, token) : await addMeal(category._id, data, token)
    setLoading(false)
    if (!result) return
    toast.success(result.message)
    onSaved()
  }

  return (
    <div className="grid grid-cols-1 gap-24 pb-100 md:m-40">
      <AdminField addPlaceholder="Enter Category" title="Category" onAdd={onAddCategory}>
        <AdminDropdown handler={setField("categoryName")} options={categories.map((item) => item.categoryName)} value={fields.categoryName} />
      </AdminField>
      <AdminInput handler={setField("meal")} placeholder="Enter Meal Number" title="Meal" type="number" value={fields.meal} />
      <AdminField addPlaceholder="Enter Diet Type" title="Diet Type" onAdd={setField("mealType")}>
        <AdminDropdown handler={setField("mealType")} options={unique([...dietTypes, fields.mealType].filter(Boolean))} value={fields.mealType} />
      </AdminField>
      <AdminInput handler={setField("title")} title="Name" value={fields.title} />
      <AdminTextEditor
        handler={setField("ingredients")}
        height="150px"
        placeholder="Provide ingredients"
        title="Ingredients"
        value={fields.ingredients}
      />
      <AdminTextEditor handler={setField("recipe")} height="150px" placeholder="Provide recipe" title="Recipe" value={fields.recipe} />
      <AdminInput handler={setField("nutrition")} placeholder="Enter nutrition" title="Nutrition" value={fields.nutrition} />
      <MediaField title="Upload cover image" type={UploadType.Image} value={image} onChange={setImage} />
      <AdminFormActions loading={loading} onCancel={onClose} onSave={onSave} />
    </div>
  )
}

export default MealForm
