import React, { useEffect, useMemo } from "react"
import { RiDeleteBin6Line } from "react-icons/ri"

/** Selects new images for a question and shows a preview of each. */
const ImagePicker = ({ images, onChange }: { images: File[], onChange: (images: File[]) => void }) => {
  const urls = useMemo(() => images.map((image) => URL.createObjectURL(image)), [images])
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls])

  return (
    <>
      {urls.length > 0 && (
        <div className="flex flex-row flex-wrap gap-20">
          {urls.map((url, index) => (
            <div key={url} className="relative flex items-end">
              <button
                aria-label="Remove image"
                className="absolute top-16 right-16 z-40"
                onClick={() => onChange(images.filter((_image, position) => position !== index))}
              >
                <RiDeleteBin6Line className="text-20 text-black" />
              </button>
              <img alt="" className="h-180 w-300 rounded-8 object-cover md:h-240" src={url} />
            </div>
          ))}
        </div>
      )}
      <input
        accept=".jpg,.jpeg,.png,.gif,.webp"
        aria-label="Upload Image"
        className="w-full rounded-8 border-1 border-grey-light bg-white p-20 focus:border-blue focus:bg-white"
        type="file"
        multiple
        onChange={(event) => onChange([...images, ...Array.from(event.target.files ?? [])])}
      />
    </>
  )
}

export default ImagePicker
