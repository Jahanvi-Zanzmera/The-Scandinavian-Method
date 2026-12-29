import dynamic from "next/dynamic"
import React from "react"
import "suneditor/dist/css/suneditor.min.css"

const SunEditor = dynamic(() => import("suneditor-react"), { ssr: false })

const BUTTONS = [
  ["font", "fontSize", "formatBlock"],
  ["paragraphStyle", "blockquote"],
  ["bold", "underline", "italic", "strike"],
  ["subscript", "superscript"],
  ["removeFormat", "undo", "redo"],
  ["fontColor", "hiliteColor"],
  ["table", "link", "image", "video"],
  ["lineHeight"],
  ["textStyle"],
  ["indent", "outdent"],
  ["align"],
  ["list"],
  ["horizontalRule"],
  ["fullScreen"],
  ["showBlocks"],
  ["codeView"],
  ["preview"],
  ["print"]
]

interface AdminTextEditorProps {
  value: string
  handler: (value: string) => void
  title?: string
  placeholder?: string
  height?: string
}

const AdminTextEditor = ({ title, placeholder = "Start typing...", value, height = "500px", handler }: AdminTextEditorProps) => (
  <div className="grid w-full grid-cols-1">
    {title && <div className="w-full text-16 text-grey-med">{title}</div>}
    <SunEditor defaultValue={value} height={height} placeholder={placeholder} setOptions={{ buttonList: BUTTONS }} onChange={handler} />
  </div>
)

export default AdminTextEditor
