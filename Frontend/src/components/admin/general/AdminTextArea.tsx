import React from "react"

interface AdminTextAreaProps {
  title: string
  value: string
  handler: (value: string) => void
  placeholder?: string
}

const AdminTextArea = ({ title, value, handler, placeholder }: AdminTextAreaProps) => (
  <div className="grid w-full grid-cols-1 gap-12">
    {title && <div className="w-full text-16 text-grey-med">{title}</div>}
    <textarea
      aria-label={title || placeholder}
      className="h-[70px] w-full resize-y rounded-8 border-1 border-grey-light bg-white p-20 focus:border-blue focus:bg-white"
      placeholder={placeholder ?? `Enter a ${title.toLowerCase()}`}
      value={value}
      onChange={(event) => handler(event.target.value)}
    />
  </div>
)

export default AdminTextArea
