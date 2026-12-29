import React, { useState } from "react"

import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminInput from "@/components/admin/general/AdminInput"
import RichText from "@/components/RichText"

interface AdminDropdownWithSearchProps {
  value: string | null
  options: string[]
  handler: (option: string) => void
  placeholder?: string
}

/** A dropdown for question titles, which can contain rich text. */
const AdminDropdownWithSearch = ({ value, options, handler, placeholder }: AdminDropdownWithSearchProps) => {
  const [search, setSearch] = useState("")

  const onSelect = (option: string) => {
    setSearch("")
    handler(option)
  }

  return (
    <AdminDropdown
      emptyText="No option found"
      handler={onSelect}
      header={<AdminInput handler={setSearch} placeholder="Enter a question" value={search} />}
      options={options.filter((option) => option.toLowerCase().includes(search.toLowerCase()))}
      placeholder={placeholder}
      render={(option) => <RichText html={option} />}
      value={value}
    />
  )
}

export default AdminDropdownWithSearch
