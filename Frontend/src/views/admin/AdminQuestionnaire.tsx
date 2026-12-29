import React, { useCallback, useEffect, useState } from "react"
import { toast } from "react-toastify"

import { deleteQuestion, getQuestion, listQuestionTitles, searchQuestions } from "@/api/questionnaire"
import QuestionEditor from "@/components/admin/forms/QuestionEditor"
import AdminList from "@/components/admin/general/AdminList"
import { AdminColumn } from "@/components/admin/general/AdminTable"
import NavAdmin from "@/components/nav/NavAdmin"
import RichText from "@/components/RichText"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { AdminSearchParams, PAGE_SIZE, useAdminSearch } from "@/hooks/useAdminSearch"
import { AdminQuestionInterface, TitleInterface } from "@/libs/interfaces"

const CATEGORIES = ["Body", "Mind", "Exercise", "Nutrition"]

const createColumns = (page: number): AdminColumn<AdminQuestionInterface>[] => [
  { title: "Question No", width: "w-[120px]", render: (_row, index) => String((page - 1) * PAGE_SIZE + index + 1).padStart(2, "0") },
  { title: "Title", width: "w-[calc(100%-480px)]", render: (row) => <RichText className="text-left" html={row.title} /> },
  { title: "Category", width: "w-[120px]", render: (row) => row.sectionName },
  { title: "Question Type", width: "w-[120px]", render: (row) => row.questionType }
]

const AdminQuestionnaire = () => {
  const { token } = useSession()
  const [questions, setQuestions] = useState<TitleInterface[]>([])
  const [edited, setEdited] = useState<AdminQuestionInterface | "new" | null>(null)

  const loadTitles = useCallback(async () => setQuestions((await listQuestionTitles(token))?.data ?? []), [token])

  useEffect(() => {
    void loadTitles()
  }, [loadTitles])

  const loadQuestions = useCallback(
    ({ filter, ...params }: AdminSearchParams) => searchQuestions({ ...params, categoryType: filter }, token),
    [token]
  )
  const search = useAdminSearch(loadQuestions)

  const reload = () => {
    search.reload()
    void loadTitles()
  }

  /** The list leaves out the conditional logic, so the full question is loaded for editing. */
  const onEdit = async ({ _id }: AdminQuestionInterface) => setEdited((await getQuestion(_id, token))?.data ?? null)

  const onDelete = async ({ _id }: AdminQuestionInterface) => {
    const result = await deleteQuestion(_id, token)
    if (!result) return
    toast.success(result.message)
    reload()
  }

  return (
    <>
      <NavAdmin title="Questionnaire" />
      <WrapperDashboard side>
        {edited ? (
          <QuestionEditor
            categories={CATEGORIES}
            question={edited === "new" ? undefined : edited}
            questions={questions}
            onSaved={() => {
              setEdited(null)
              reload()
            }}
            onClose={() => setEdited(null)}
          />
        ) : (
          <AdminList
            addTitle="Add New Question"
            columns={createColumns(search.query.page)}
            emptyText="No Question found"
            filterOptions={CATEGORIES}
            filterPlaceholder="Category Type"
            search={search}
            onAdd={() => setEdited("new")}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        )}
      </WrapperDashboard>
    </>
  )
}

export default AdminQuestionnaire
