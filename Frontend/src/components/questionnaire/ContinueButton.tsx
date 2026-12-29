import React from "react"

const ContinueButton = ({ onClick }: { onClick: () => void }) => (
  <div className="flex w-full justify-center">
    <button className="h-56 w-full max-w-full rounded-8 bg-blue text-16 font-semibold text-white sm:w-[368px]" onClick={onClick}>
      Continue
    </button>
  </div>
)

export default ContinueButton
