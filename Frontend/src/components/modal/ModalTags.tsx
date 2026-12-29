import React, { useEffect, useState } from "react"
import { AiFillEdit } from "react-icons/ai"
import { RiDeleteBinFill } from "react-icons/ri"

import AdminButton from "@/components/admin/general/AdminButton"
import AdminButtonAdd from "@/components/admin/general/AdminButtonAdd"
import Modal from "@/components/modal/Modal"
import { TitleInterface } from "@/libs/interfaces"

interface ModalTagsProps {
  open: boolean
  title: string
  list: TitleInterface[]
  onClose: () => void
  onAdd: (title: string) => void
  onDelete: (id: string) => void
  onUpdate: (id: string, title: string) => void
}

/** Manages a list of titles, such as exercise tags or stress categories. */
const ModalTags = ({ open, title, list, onClose, onAdd, onDelete, onUpdate }: ModalTagsProps) => {
  const [edited, setEdited] = useState<TitleInterface | null>(null)

  useEffect(() => {
    setEdited(null)
  }, [open])

  const onSave = () => {
    if (edited?.title) onUpdate(edited._id, edited.title)
    setEdited(null)
  }

  return (
    <Modal handler={onClose} open={open}>
      <div className="grid w-full grid-cols-1 gap-24 py-20 px-30">
        <div className="flex items-center justify-between align-middle">
          <div className="text-24 font-semibold text-grey-dark sm:text-32">{title}</div>
          <div className="text-right">
            <AdminButtonAdd handler={onAdd} placeholder={`Enter ${title}`} />
          </div>
        </div>
        <div className="grid w-full grid-cols-1 gap-5">
          {list.map((item) => edited?._id === item._id ? (
            <div key={item._id} className="flex flex-wrap gap-10 rounded-6 border-1 border-blue bg-white p-10 md:flex-nowrap">
              <input
                aria-label={title}
                className="flex w-full items-center text-16 text-grey-dark"
                value={edited.title}
                onChange={(event) => setEdited({ ...edited, title: event.target.value })}
              />
              <div className="flex gap-10">
                <AdminButton handler={onSave} title="Save" variant="primary" />
                <AdminButton handler={() => setEdited(null)} title="Cancel" />
              </div>
            </div>
          ) : (
            <div key={item._id} className="flex justify-between rounded-6 border-1 border-grey-light bg-white p-10">
              <div className="w-full text-grey-med">{item.title}</div>
              <div className="flex w-[120px] justify-end gap-10">
                <button aria-label="Edit" onClick={() => setEdited(item)}>
                  <AiFillEdit className="text-22 text-blue" />
                </button>
                <button aria-label="Delete" onClick={() => onDelete(item._id)}>
                  <RiDeleteBinFill className="text-22 text-red" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

export default ModalTags
