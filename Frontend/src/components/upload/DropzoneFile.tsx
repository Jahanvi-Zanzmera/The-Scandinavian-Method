import React from "react"
import { Accept, FileRejection, useDropzone } from "react-dropzone"
import { IoMdCloudUpload } from "react-icons/io"
import { toast } from "react-toastify"

import { UploadType } from "@/libs/enums"

const MAX_SIZE = 250 * 1024 * 1024

/** The same types as the API accepts. */
const ACCEPT: Record<UploadType, Accept> = {
  [UploadType.Image]: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/gif": [".gif"], "image/webp": [".webp"] },
  [UploadType.Video]: { "video/mp4": [".mp4"], "video/webm": [".webm"], "video/quicktime": [".mov"], "video/x-msvideo": [".avi"] }
}

const DropzoneFile = ({ type, onFile }: { type: UploadType, onFile: (file: File) => void }) => {
  const onDrop = (files: File[], rejections: FileRejection[]) => {
    if (rejections.length > 0) toast.error(rejections[0].errors[0].message)
    if (files.length > 0) onFile(files[0])
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: ACCEPT[type], maxSize: MAX_SIZE, multiple: false })

  return (
    <div
      {...getRootProps()}
      className={`w-full cursor-pointer rounded-8 border-1 bg-white p-14 ${isDragActive ? "border-blue-dark" : "border-grey-light"}`}
    >
      <input {...getInputProps()} />
      <div className="flex w-full items-center justify-center space-x-[16px]">
        <IoMdCloudUpload className="text-24 text-grey-dark" />
        <div className="text-14 text-grey-dark">
          Drag & Drop files or <span className="underline">browse</span>
        </div>
      </div>
    </div>
  )
}

export default DropzoneFile
