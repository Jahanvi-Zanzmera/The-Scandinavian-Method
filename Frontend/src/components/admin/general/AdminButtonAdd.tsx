import React, { useState } from "react"
import { MdAdd } from "react-icons/md"

import ModalAdd from "@/components/modal/ModalAdd"

const AdminButtonAdd = ({ placeholder, handler }: { placeholder: string, handler: (value: string) => void }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button aria-label={placeholder} type="button" onClick={() => setOpen(!open)}>
        <MdAdd className="text-24 text-blue" />
      </button>
      {open && <ModalAdd placeholder={placeholder} onAdd={handler} onClose={() => setOpen(false)} />}
    </>
  )
}

export default AdminButtonAdd
