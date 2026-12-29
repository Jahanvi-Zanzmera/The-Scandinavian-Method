import Image from "next/image"
import React, { useEffect, useMemo } from "react"
import { RiDeleteBinFill } from "react-icons/ri"

import Video from "@/components/media/Video"
import DropzoneFile from "@/components/upload/DropzoneFile"
import { UploadType } from "@/libs/enums"

/** A stored URL, a new file, or null when there is none. */
export type Media = string | File | null

/** An empty value tells the API to clear the field. */
export const appendMedia = (data: FormData, name: string, media: Media) => data.append(name, media || "null")

const usePreviewUrl = (media: Media) => {
  const url = useMemo(() => (media instanceof File ? URL.createObjectURL(media) : media), [media])
  useEffect(() => () => {
    if (url?.startsWith("blob:")) URL.revokeObjectURL(url)
  }, [url])
  return url
}

interface MediaFieldProps {
  title: string
  type: UploadType
  value: Media
  onChange: (media: Media) => void
}

const MediaField = ({ title, type, value, onChange }: MediaFieldProps) => {
  const url = usePreviewUrl(value)
  return (
    <div className="grid w-full grid-cols-1 gap-20">
      <div className="w-full text-16 font-semibold text-grey-dark">{title}</div>
      {url && (
        <div className="flex w-full items-center overflow-hidden rounded-8 md:w-520">
          {type === UploadType.Video ? (
            <Video key={url} src={url} />
          ) : (
            <div className="aspect-w-16 aspect-h-9 w-full bg-grey-med">
              <Image alt="" className="rounded-8 object-cover" sizes="520px" src={url} unoptimized={url.startsWith("blob:")} fill />
            </div>
          )}
          <button aria-label="Remove file" className="ml-14" onClick={() => onChange(null)}>
            <RiDeleteBinFill className="text-22 text-red" />
          </button>
        </div>
      )}
      <DropzoneFile type={type} onFile={onChange} />
    </div>
  )
}

export default MediaField
