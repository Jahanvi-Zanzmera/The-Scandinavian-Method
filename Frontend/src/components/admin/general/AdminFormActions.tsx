import React from "react"

import AdminButton from "@/components/admin/general/AdminButton"
import AdminButtonLoading from "@/components/admin/general/AdminButtonLoading"

const AdminFormActions = ({ loading, onSave, onCancel }: { loading: boolean, onSave: () => void, onCancel: () => void }) => (
  <div className="flex w-full justify-start gap-20">
    {loading ? (
      <AdminButtonLoading />
    ) : (
      <>
        <AdminButton handler={onSave} title="Save" variant="primary" />
        <AdminButton handler={onCancel} title="Cancel" />
      </>
    )}
  </div>
)

export default AdminFormActions
