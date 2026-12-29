import React, { useCallback, useEffect, useState } from "react"
import { toast } from "react-toastify"

import { addStressCategory, deleteStress, deleteStressCategory, listStressCategories, searchStress, updateStressCategory } from "@/api/stress"
import StressForm from "@/components/admin/forms/StressForm"
import AdminList from "@/components/admin/general/AdminList"
import { AdminColumn } from "@/components/admin/general/AdminTable"
import ModalTags from "@/components/modal/ModalTags"
import NavAdmin from "@/components/nav/NavAdmin"
import RichText from "@/components/RichText"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { AdminSearchParams, useAdminSearch } from "@/hooks/useAdminSearch"
import { CategoryInterface, StressDetailInterface } from "@/libs/interfaces"

const SORT_FIELDS = { Category: "categoryName", Description: "description", Title: "title" }

const COLUMNS: AdminColumn<StressDetailInterface>[] = [
  { title: "Category", width: "w-[120px]", render: (row) => row.categoryName },
  { title: "Title", width: "w-[120px]", render: (row) => row.title },
  { title: "Description", width: "w-[calc(100%-360px)]", render: (row) => <RichText className="textEditorHTML" html={row.description} /> }
]

const AdminStress = () => {
  const { token } = useSession()
  const [categories, setCategories] = useState<CategoryInterface[]>([])
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
  const [edited, setEdited] = useState<StressDetailInterface | "new" | null>(null)

  const loadCategories = useCallback(async () => setCategories((await listStressCategories(token))?.data ?? []), [token])

  useEffect(() => {
    void loadCategories()
  }, [loadCategories])

  const loadDetails = useCallback(({ filter, ...params }: AdminSearchParams) => {
    const categoryId = categories.find(({ categoryName }) => categoryName === filter)?._id
    return searchStress({ ...params, categoryId }, token)
  }, [categories, token])
  const search = useAdminSearch(loadDetails, SORT_FIELDS)

  const changeCategories = async (change: Promise<unknown>, message: string) => {
    if (!(await change)) return
    toast.success(message)
    await loadCategories()
  }

  const onAddCategory = (name: string) => {
    if (categories.some(({ categoryName }) => categoryName === name)) return toast.info("Category is already in the list.")
    void changeCategories(addStressCategory(name, token), "Category added to the list.")
  }

  const onDelete = async ({ _id, categoryId }: StressDetailInterface) => {
    const result = await deleteStress(categoryId, _id, token)
    if (!result) return
    toast.success(result.message)
    search.reload()
  }

  return (
    <>
      <NavAdmin title="Stress management" />
      <WrapperDashboard>
        {edited ? (
          <StressForm
            categories={categories}
            detail={edited === "new" ? undefined : edited}
            onSaved={() => {
              setEdited(null)
              search.reload()
            }}
            onAddCategory={onAddCategory}
            onClose={() => setEdited(null)}
          />
        ) : (
          <>
            <AdminList
              actions={
                <button className="rounded-8 bg-blue py-15 px-30 font-bold text-white" onClick={() => setIsCategoriesOpen(true)}>
                  Categories
                </button>
              }
              columns={COLUMNS}
              filterOptions={categories.map(({ categoryName }) => categoryName)}
              search={search}
              sortOptions={Object.keys(SORT_FIELDS)}
              onAdd={() => setEdited("new")}
              onDelete={onDelete}
              onEdit={setEdited}
            />
            <ModalTags
              list={categories.map(({ _id, categoryName }) => ({ _id, title: categoryName }))}
              open={isCategoriesOpen}
              title="Categories"
              onAdd={onAddCategory}
              onClose={() => setIsCategoriesOpen(false)}
              onDelete={(id) => void changeCategories(deleteStressCategory(id, token), "Category deleted from the list.")}
              onUpdate={(id, name) => void changeCategories(updateStressCategory(id, name, token), "Category updated successfully.")}
            />
          </>
        )}
      </WrapperDashboard>
    </>
  )
}

export default AdminStress
