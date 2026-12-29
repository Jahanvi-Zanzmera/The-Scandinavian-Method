import React from "react"

interface AdminButtonProps {
  handler: () => void
  title: string
  variant?: "primary" | "secondary"
}

const STYLES = {
  primary: "bg-blue-dark text-white hover:bg-blue",
  secondary: "border-1 border-blue-dark hover:bg-grey-light"
}

const AdminButton = ({ handler, title, variant = "secondary" }: AdminButtonProps) => (
  <button className={`tr flex h-48 items-center justify-center rounded-8 px-30 text-16 ${STYLES[variant]}`} onClick={handler}>
    {title}
  </button>
)

export default AdminButton
