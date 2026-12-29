import React, { ReactNode, useState } from "react"
import { MdKeyboardArrowDown } from "react-icons/md"

interface AdminDropdownProps {
  options: string[]
  handler: (option: string) => void
  value?: string | null
  /** Selected values, for a list that allows several. The handler receives the option that was clicked. */
  values?: string[]
  placeholder?: string
  /** Replaces the plain text of options and value, for example for rich text. */
  render?: (option: string) => ReactNode
  /** Content above the options, such as a search field. */
  header?: ReactNode
  emptyText?: string
}

const AdminDropdown = (props: AdminDropdownProps) => {
  const { options, handler, value, values, placeholder, render = (option) => option, header, emptyText } = props
  const [open, setOpen] = useState(false)
  const selected = values ?? (value ? [value] : [])

  const onSelect = (option: string) => {
    setOpen(false)
    handler(option)
  }

  return (
    <div className="relative flex w-full">
      <button
        className="flex w-full items-center gap-6 rounded-8 border-1 border-grey-light bg-white p-15 focus:border-blue focus:bg-white"
        type="button"
        onClick={() => setOpen(!open)}
      >
        {selected.length > 0 ? (
          <div className="min-w-[80px] text-left text-18 font-semibold text-grey-med sm:text-16">
            {selected.map((item, index) => (
              <React.Fragment key={item}>
                {index > 0 && ", "}
                {render(item)}
              </React.Fragment>
            ))}
          </div>
        ) : (
          <div className="min-w-[80px] text-18 text-gray-400 sm:text-16">{placeholder}</div>
        )}
        <MdKeyboardArrowDown className="ml-auto text-20 text-blue" />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-10 min-w-[230px] rounded-8 border-1 border-grey-light bg-white p-6">
          {header}
          <div className="max-h-320 overflow-auto">
            {options.map((option) => (
              <button
                key={option}
                className="tr w-full rounded-4 px-12 py-6 text-left text-14 hover:bg-grey-light"
                type="button"
                onClick={() => onSelect(option)}
              >
                {render(option)}
              </button>
            ))}
            {options.length === 0 && emptyText && <div className="p-10">{emptyText}</div>}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDropdown
