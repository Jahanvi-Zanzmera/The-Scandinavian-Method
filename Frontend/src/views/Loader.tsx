import React from "react"

import Loading from "@/public/img/loading.svg"

const Loader = () => {
  return (
    <div
      aria-label="Loading..."
      className="flex h-screen flex-col items-center justify-center gap-10 space-x-2"
      role="status"
    >
      <Loading className="h-40 w-40 animate-spin" />
      <span className="text-center text-18 text-grey-med">Loading...</span>
    </div>
  )
}

export default Loader
