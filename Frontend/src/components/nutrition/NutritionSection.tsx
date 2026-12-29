import React from "react"

import NutritionRecipe from "@/components/nutrition/NutritionRecipe"
import { MealInterface } from "@/libs/interfaces"

const NutritionSection = ({ meals }: { meals: MealInterface[] }) => (
  <div className="relative w-full pb-20 xl:pb-24">
    {meals.length > 0 ? (
      <div className="grid w-full grid-flow-col justify-start gap-16 sm:gap-24">
        {meals.map((meal) => <NutritionRecipe key={meal._id} recipe={meal} />)}
      </div>
    ) : (
      <div className="w-full text-16 text-grey-med">No recipes found</div>
    )}
  </div>
)

export default NutritionSection
