import React, { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "react-toastify"

import { addTag, deleteExercise, deleteTag, listExerciseCategories, listExerciseDays, searchExercises, updateTag } from "@/api/exercises"
import ExerciseForm, { ExerciseLabels } from "@/components/admin/forms/ExerciseForm"
import AdminList from "@/components/admin/general/AdminList"
import { AdminColumn } from "@/components/admin/general/AdminTable"
import Video from "@/components/media/Video"
import ModalTags from "@/components/modal/ModalTags"
import NavAdmin from "@/components/nav/NavAdmin"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { AdminSearchParams, useAdminSearch } from "@/hooks/useAdminSearch"
import { tagTitle } from "@/libs/helpers"
import { ExerciseCategoryInterface, ExerciseCategoryTitle, ExerciseInterface } from "@/libs/interfaces"
import { ADMIN_EXERCISE_LINKS } from "@/libs/navigation"

const LABELS: Record<ExerciseCategoryTitle, ExerciseLabels> = {
  General: { tag: "Exercise Level", day: "Day", hasManyTags: false, hasVideo: false },
  Postural: { tag: "Tag", day: "Phases", hasManyTags: true, hasVideo: true }
}

const lines = (values: string[] = []) => values.map((value) => <div key={value}>{value}</div>)

const createColumns = ({ tag, day, hasVideo }: ExerciseLabels): AdminColumn<ExerciseInterface>[] => [
  { title: day, width: "w-[120px]", render: (row) => lines(row.day) },
  ...(hasVideo ? [{ title: "", width: "w-[120px]", render: (row: ExerciseInterface) => row.video && <Video src={row.video} /> }] : []),
  { title: tag, width: "w-[120px]", render: (row) => lines(row.tag?.map(tagTitle)) },
  { title: "Title", width: "w-[150px]", render: (row) => row.title },
  { title: "Description", width: "w-[calc(100%-510px)]", render: (row) => row.description }
]

const AdminExercises = ({ categoryTitle }: { categoryTitle: ExerciseCategoryTitle }) => {
  const { token } = useSession()
  const labels = LABELS[categoryTitle]
  const [category, setCategory] = useState<ExerciseCategoryInterface>()
  const [days, setDays] = useState<string[]>([])
  const [isTagsOpen, setIsTagsOpen] = useState(false)
  /** The exercise in the form, "new" for an empty form, or null for the list. */
  const [edited, setEdited] = useState<ExerciseInterface | "new" | null>(null)

  const sortFields = useMemo(
    () => ({ [labels.day]: "day", Description: "description", [labels.tag]: "tag", Title: "title" }),
    [labels]
  )
  const columns = useMemo(() => createColumns(labels), [labels])

  const loadCategory = useCallback(async () => {
    const categories = (await listExerciseCategories(token))?.data
    setCategory(categories?.find(({ title }) => title === categoryTitle))
  }, [categoryTitle, token])

  useEffect(() => {
    void loadCategory()
  }, [loadCategory])

  const categoryId = category?._id
  useEffect(() => {
    if (!categoryId) return
    const loadDays = async () => setDays((await listExerciseDays(categoryId, token))?.data ?? [])
    void loadDays()
  }, [categoryId, token])

  const tags = category?.tags
  const loadExercises = useCallback(({ filter, ...params }: AdminSearchParams) => {
    const tagId = tags?.find(({ title }) => title === filter)?._id
    return searchExercises({ ...params, tagId, exerciseType: categoryTitle }, token)
  }, [categoryTitle, tags, token])
  const search = useAdminSearch(loadExercises, sortFields)

  /** Runs a change of the tag list and reloads the list afterwards. */
  const changeTags = async (change: (id: string) => Promise<unknown>, message: string) => {
    if (!categoryId || !(await change(categoryId))) return
    toast.success(message)
    await loadCategory()
  }

  const onAddTag = (title: string) => {
    if (tags?.some((tag) => tag.title === title)) return toast.info("Tag is already in the list.")
    void changeTags((id) => addTag(id, title, token), "Tag added to the list.")
  }

  const onDelete = async ({ _id }: ExerciseInterface) => {
    const result = await deleteExercise(_id, token)
    if (!result) return
    toast.success(result.message)
    search.reload()
  }

  return (
    <>
      <NavAdmin cols={ADMIN_EXERCISE_LINKS.length} title={`${categoryTitle} exercises`} toggles={ADMIN_EXERCISE_LINKS} />
      <WrapperDashboard side>
        {edited && category ? (
          <ExerciseForm
            category={category}
            days={days}
            exercise={edited === "new" ? undefined : edited}
            labels={labels}
            onSaved={() => {
              setEdited(null)
              search.reload()
            }}
            onAddTag={labels.hasManyTags ? onAddTag : undefined}
            onClose={() => setEdited(null)}
          />
        ) : (
          <>
            <AdminList
              actions={labels.hasManyTags && (
                <button className="rounded-8 bg-blue py-15 px-30 font-bold text-white" onClick={() => setIsTagsOpen(true)}>Tags</button>
              )}
              columns={columns}
              filterOptions={(tags ?? []).map(({ title }) => title)}
              search={search}
              sortOptions={Object.keys(sortFields)}
              onAdd={() => setEdited("new")}
              onDelete={onDelete}
              onEdit={setEdited}
            />
            <ModalTags
              list={tags ?? []}
              open={isTagsOpen}
              title="Tags"
              onAdd={onAddTag}
              onClose={() => setIsTagsOpen(false)}
              onDelete={(tagId) => void changeTags((id) => deleteTag(id, tagId, token), "Tag deleted from the list.")}
              onUpdate={(tagId, title) => void changeTags((id) => updateTag(id, tagId, title, token), "Tag updated successfully.")}
            />
          </>
        )}
      </WrapperDashboard>
    </>
  )
}

export default AdminExercises
