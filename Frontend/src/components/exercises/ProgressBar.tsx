import React from "react"

const ProgressBar = ({ progress }: { progress: number }) => (
  <div className="relative w-full overflow-hidden rounded-8 bg-[#e0e0df]">
    <div className="relative h-24 bg-blue-dark transition-[width] duration-500 ease-in-out" style={{ width: `${progress}%` }}>
      <span className="absolute right-10 top-1/2 -translate-y-1/2 font-bold text-white">{Math.round(progress)}%</span>
    </div>
  </div>
)

export default ProgressBar
