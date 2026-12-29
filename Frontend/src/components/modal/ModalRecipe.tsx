import React from "react"

import Modal from "@/components/modal/Modal"
import RichText from "@/components/RichText"

interface ModalRecipeProps {
  open: boolean
  handler: (value: boolean) => void
  ingredients: string
  instructions: string
}

const ModalRecipe = ({ open, handler, ingredients, instructions }: ModalRecipeProps) => (
  <Modal handler={handler} open={open}>
    <div className="grid w-full grid-cols-1 gap-24 py-20 px-30">
      {[["Ingredients", ingredients], ["Recipe", instructions]].map(([title, html]) => (
        <div key={title} className="grid w-full grid-cols-1 gap-16">
          <div className="w-full text-32 font-bold text-grey-dark">{title}</div>
          <RichText className="w-full list-disc pl-18" html={html} />
        </div>
      ))}
    </div>
  </Modal>
)

export default ModalRecipe
