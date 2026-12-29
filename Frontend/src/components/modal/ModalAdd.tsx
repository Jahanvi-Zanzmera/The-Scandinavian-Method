import React, { useState } from "react"
import { toast } from "react-toastify"

import Modal from "@/components/modal/Modal"

const ModalAdd = ({ placeholder, onAdd, onClose }: { placeholder: string, onAdd: (value: string) => void, onClose: () => void }) => {
  const [name, setName] = useState("")

  const onSubmit = () => {
    if (!name.trim()) return toast.error("Please enter a name")
    onAdd(name.trim())
    onClose()
  }

  return (
    <Modal handler={onClose} open>
      <div className="grid w-full grid-cols-[1fr,auto] items-center gap-16 p-20 sm:p-30">
        <input
          aria-label={placeholder}
          className="flex h-56 w-full items-center rounded-8 border-1 border-grey-light px-16 text-16 text-grey-dark"
          placeholder={placeholder}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button className="flex h-56 items-center justify-center rounded-8 bg-blue px-24 text-white sm:px-32" onClick={onSubmit}>
          Add
        </button>
      </div>
    </Modal>
  )
}

export default ModalAdd
