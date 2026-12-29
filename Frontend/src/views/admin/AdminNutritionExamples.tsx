import Image from "next/image"
import React, { useCallback, useEffect, useState } from "react"
import { toast } from "react-toastify"

import { addMealCategory, deleteMeal, listMealCategories, searchMeals } from "@/api/nutrition"
import MealForm from "@/components/admin/forms/MealForm"
import AdminList from "@/components/admin/general/AdminList"
import { AdminColumn } from "@/components/admin/general/AdminTable"
import NavAdmin from "@/components/nav/NavAdmin"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { AdminSearchParams, useAdminSearch } from "@/hooks/useAdminSearch"
import { unique } from "@/libs/helpers"
import { CategoryInterface, MealInterface } from "@/libs/interfaces"
import { ADMIN_NUTRITION_LINKS } from "@/libs/navigation"

const SORT_FIELDS = { Category: "categoryName", Meal: "meal", "Meal Type": "mealType", Name: "title", Nutrition: "nutrition" }

const COLUMNS: AdminColumn<MealInterface>[] = [
  {
    title: "",
    width: "w-[80px]",
    render: ({ image }) => image && (
      <div className="aspect-w-16 aspect-h-9 overflow-hidden rounded-8 bg-grey-med">
        <Image alt="" className="object-cover" sizes="80px" src={image} fill />
      </div>
    )
  },
  { title: "Meals", width: "w-[80px]", render: (row) => row.meal },
  { title: "Meal Type", width: "w-[80px]", render: (row) => row.mealType },
  { title: "Name", width: "w-[100px]", render: (row) => row.title },
  { title: "Category", width: "w-[80px]", render: (row) => row.categoryName },
  { title: "Nutrition", width: "w-[150px]", render: (row) => row.nutrition }
]

const AdminNutritionExamples = () => {
  const { token } = useSession()
  const [categories, setCategories] = useState<CategoryInterface[]>([])
  const [dietTypes, setDietTypes] = useState<string[]>([])
  const [edited, setEdited] = useState<MealInterface | "new" | null>(null)

  const loadCategories = useCallback(async () => setCategories((await listMealCategories(token))?.data ?? []), [token])

  useEffect(() => {
    const loadDietTypes = async () => {
      const meals = (await searchMeals({ pageNo: 1, perPage: 100 }, token))?.data ?? []
      setDietTypes(unique(meals.flatMap(({ mealType }) => mealType || [])))
    }
    void loadCategories()
    void loadDietTypes()
  }, [loadCategories, token])

  const loadMeals = useCallback(({ filter, ...params }: AdminSearchParams) => {
    const categoryId = categories.find(({ categoryName }) => categoryName === filter)?._id
    return searchMeals({ ...params, categoryId }, token)
  }, [categories, token])
  const search = useAdminSearch(loadMeals, SORT_FIELDS)

  const onAddCategory = async (name: string) => {
    if (categories.some(({ categoryName }) => categoryName === name)) return toast.info("Category is already in the list.")
    if (!(await addMealCategory(name, token))) return
    toast.success("Category added to the list.")
    await loadCategories()
  }

  const onDelete = async ({ _id, categoryId }: MealInterface) => {
    const result = await deleteMeal(categoryId, _id, token)
    if (!result) return
    toast.success(result.message)
    search.reload()
  }

  return (
    <>
      <NavAdmin title="Nutrition examples" toggles={ADMIN_NUTRITION_LINKS} />
      <WrapperDashboard>
        {edited ? (
          <MealForm
            categories={categories}
            dietTypes={dietTypes}
            meal={edited === "new" ? undefined : edited}
            onSaved={() => {
              setEdited(null)
              search.reload()
            }}
            onAddCategory={(name) => void onAddCategory(name)}
            onClose={() => setEdited(null)}
          />
        ) : (
          <AdminList
            columns={COLUMNS}
            filterOptions={categories.map(({ categoryName }) => categoryName)}
            search={search}
            sortOptions={Object.keys(SORT_FIELDS)}
            onAdd={() => setEdited("new")}
            onDelete={onDelete}
            onEdit={setEdited}
          />
        )}
      </WrapperDashboard>
    </>
  )
}

export default AdminNutritionExamples
