import React, { ReactNode } from "react"

const TITLE = "w-full text-left text-24 font-bold text-grey-dark sm:text-32 md:text-40 xl:text-center"

const ExercisesContent = ({ title, children }: { title: string, children: ReactNode }) => (
  <div className="flex w-full justify-center sm:pb-30 xl:px-20">
    <div className="grid w-[680px] grid-cols-1 justify-items-center">
      <div className="w-[500px] max-w-full text-16 text-grey-dark">
        <div className={`mb-18 ${TITLE}`}>{title}</div>
        {children}
      </div>
    </div>
  </div>
)

export default ExercisesContent
