import React, { useEffect, useState } from "react"
import { toast } from "react-toastify"

import { InformationApi } from "@/api/information"
import AdminButton from "@/components/admin/general/AdminButton"
import AdminFormActions from "@/components/admin/general/AdminFormActions"
import AdminTextEditor from "@/components/admin/general/AdminTextEditor"
import NavAdmin from "@/components/nav/NavAdmin"
import RichText from "@/components/RichText"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { InformationInterface, LinkInterface } from "@/libs/interfaces"
import Loader from "@/views/Loader"

/** Length of the markup that the editor leaves behind when it is empty. */
const EMPTY_LENGTH = 11

interface AdminInformationProps {
  api: InformationApi
  title: string
  links: LinkInterface[]
}

/** Shows and edits one information text. */
const AdminInformation = ({ api, title, links }: AdminInformationProps) => {
  const { token } = useSession()
  const [saved, setSaved] = useState<InformationInterface | null>(null)
  const [draft, setDraft] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      setSaved((await api.retrieve(token))?.data ?? null)
      setLoading(false)
    }
    void load()
  }, [api, token])

  const onEdit = () => {
    setDraft(saved?.information ?? "")
    setIsEditing(true)
  }

  const onSave = async () => {
    if (draft.length <= EMPTY_LENGTH) return toast.error("Please add information.")
    setIsSaving(true)
    const result = saved ? await api.update(saved._id, draft, token) : await api.create(draft, token)
    setIsSaving(false)
    if (!result) return
    toast.success(result.message)
    setSaved({ _id: saved?._id ?? result.data._id, information: draft })
    setIsEditing(false)
  }

  const renderContent = () => {
    if (loading) return <Loader />
    if (isEditing) {
      return (
        <div className="grid w-full grid-cols-1 gap-24">
          <AdminTextEditor handler={setDraft} value={draft} />
          <AdminFormActions loading={isSaving} onCancel={() => setIsEditing(false)} onSave={onSave} />
        </div>
      )
    }
    return (
      <div className="grid w-full grid-cols-1 gap-24">
        {saved ? (
          <RichText className="textEditorHTML" html={saved.information} />
        ) : (
          <div className="flex items-center justify-center text-26">No information found</div>
        )}
        <div className="flex w-full justify-start">
          <AdminButton handler={onEdit} title={saved ? "Edit" : "Add"} variant="primary" />
        </div>
      </div>
    )
  }

  return (
    <>
      <NavAdmin cols={links.length} title={title} toggles={links} />
      <WrapperDashboard>{renderContent()}</WrapperDashboard>
    </>
  )
}

export default AdminInformation
