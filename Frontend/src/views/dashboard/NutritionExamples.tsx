import React, { useEffect, useRef, useState } from "react"
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md"
import ScrollContainer from "react-indiana-drag-scroll"

import { searchMeals } from "@/api/nutrition"
import Nav from "@/components/nav/Nav"
import NutritionSection from "@/components/nutrition/NutritionSection"
import ProfileDropdown from "@/components/profile/ProfileDropdown"
import WrapperDashboard from "@/components/wrapper/WrapperDashboard"
import { useSession } from "@/contexts/SessionContext"
import { unique } from "@/libs/helpers"
import { MealInterface } from "@/libs/interfaces"
import { PATIENT_NUTRITION_LINKS } from "@/libs/navigation"
import Loading from "@/public/img/loading.svg"

const ALL = "All"
const SCROLL_STEP = 300
const ARROW = "absolute top-[35%] z-10 inline-block rounded-full bg-opacity_4 lg:p-20"

const CategoryRow = ({ category, meals }: { category: string, meals: MealInterface[] }) => {
  const container = useRef<HTMLElement>(null)
  const scroll = (distance: number) => {
    if (container.current) container.current.scrollLeft += distance
  }

  return (
    <div>
      <div className="mb-16 w-full text-24 font-bold text-grey-dark sm:text-32">{category}</div>
      <div className="relative">
        <button aria-label="Next" className={`${ARROW} right-20`} onClick={() => scroll(SCROLL_STEP)}>
          <MdKeyboardArrowRight className="text-40 text-white" />
        </button>
        <ScrollContainer className="w-full pb-20 xl:pb-24" innerRef={container}>
          <NutritionSection meals={meals} />
        </ScrollContainer>
        <button aria-label="Previous" className={`${ARROW} left-20`} onClick={() => scroll(-SCROLL_STEP)}>
          <MdKeyboardArrowLeft className="text-40 text-white" />
        </button>
      </div>
    </div>
  )
}

const NutritionExamples = () => {
  const { token } = useSession()
  const [meals, setMeals] = useState<MealInterface[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState(ALL)

  useEffect(() => {
    const load = async () => {
      setMeals((await searchMeals({ pageNo: 1, perPage: 100 }, token))?.data ?? [])
      setLoading(false)
    }
    void load()
  }, [token])

  const categories = unique(meals.map(({ categoryName }) => categoryName))
  const mealsOf = (name: string) => meals.filter(({ categoryName }) => categoryName === name)

  return (
    <>
      <Nav title="Nutrition" toggles={PATIENT_NUTRITION_LINKS} />
      <WrapperDashboard>
        {loading ? (
          <div className="flex h-[50vh] items-center justify-center">
            <Loading className="h-40 w-40 animate-spin" />
          </div>
        ) : (
          <>
            <div className="mb-20 flex items-center justify-end sm:p-10 md:p-20">
              <p className="mr-20 text-20 font-semibold text-blue">Filter by:</p>
              <ProfileDropdown handler={setCategory} options={[ALL, ...categories]} value={category} />
            </div>
            <div className="grid w-full grid-cols-1 sm:p-10 md:p-20">
              {category === ALL
                ? categories.map((name) => <CategoryRow key={name} category={name} meals={mealsOf(name)} />)
                : <NutritionSection meals={mealsOf(category)} />}
            </div>
          </>
        )}
      </WrapperDashboard>
    </>
  )
}

export default NutritionExamples
