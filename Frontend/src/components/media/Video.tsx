import React from "react"

const Video = ({ src }: { src: string }) => (
  <div className="w-full overflow-hidden rounded-8 sm:block">
    <div className="aspect-w-16 aspect-h-9 w-full bg-grey-med">
      <video controls>
        <source src={src} />
        Your browser does not support the video tag.
      </video>
    </div>
  </div>
)

export default Video
