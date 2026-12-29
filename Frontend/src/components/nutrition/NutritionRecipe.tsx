import Image from "next/image"
import React, { useState } from "react"

import ModalRecipe from "@/components/modal/ModalRecipe"
import RichText from "@/components/RichText"
import { MealInterface } from "@/libs/interfaces"

const NutritionRecipe = ({ recipe }: { recipe: MealInterface }) => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="h-full w-[327px] overflow-hidden rounded-8 bg-white shadow-sm" onClick={() => setOpen(!open)}>
        <div className="relative h-[240px] w-full">
          {recipe.image && <Image alt={recipe.title} className="h-full object-cover" sizes="327px" src={recipe.image} fill />}
        </div>
        <div className="w-full p-16">
          <div className="mb-8 w-full text-left text-16 font-medium text-grey-dark">{recipe.title}</div>
          <RichText className="mb-8 h-[50px] w-full overflow-hidden text-left text-14 text-grey-med" html={recipe.ingredients} />
          <div className="w-full text-left text-16 font-semibold text-blue">Show ingredients and recipe</div>
        </div>
      </button>
      <ModalRecipe handler={setOpen} ingredients={recipe.ingredients} instructions={recipe.recipe} open={open} />
    </>
  )
}

export default NutritionRecipe
