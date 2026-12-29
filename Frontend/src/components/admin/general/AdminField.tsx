import React, { ReactNode } from "react"

import AdminButtonAdd from "@/components/admin/general/AdminButtonAdd"

interface AdminFieldProps {
  title: string
  children: ReactNode
  /** Shows a button that adds a new option. */
  onAdd?: (value: string) => void
  addPlaceholder?: string
}

/** A labelled form field with an optional button to add an option. */
const AdminField = ({ title, children, onAdd, addPlaceholder = "" }: AdminFieldProps) => (
  <div className="grid w-full grid-cols-1 gap-12">
    <div className="w-full text-16 text-grey-med">{title}</div>
    <div className="flex items-center gap-20">
      <div className="w-full md:w-1/2">{children}</div>
      {onAdd && <AdminButtonAdd handler={onAdd} placeholder={addPlaceholder} />}
    </div>
  </div>
)

export default AdminField
