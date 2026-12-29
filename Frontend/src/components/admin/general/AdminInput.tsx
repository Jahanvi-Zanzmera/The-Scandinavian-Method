import React from "react"

interface AdminInputProps {
  value: string
  handler: (value: string) => void
  title?: string
  placeholder?: string
  type?: "text" | "number"
}

const AdminInput = ({ title = "", value, handler, placeholder, type = "text" }: AdminInputProps) => (
  <div className="grid w-full grid-cols-1 gap-12">
    {title && <div className="w-full text-16 text-grey-med">{title}</div>}
    <input
      aria-label={title || placeholder}
      className="h-56 w-full resize-none rounded-8 border-1 border-grey-light bg-white p-20 focus:border-blue focus:bg-white"
      placeholder={placeholder ?? `Enter a ${title.toLowerCase()}`}
      type={type}
      value={value}
      onChange={(event) => handler(event.target.value)}
    />
  </div>
)

export default AdminInput
