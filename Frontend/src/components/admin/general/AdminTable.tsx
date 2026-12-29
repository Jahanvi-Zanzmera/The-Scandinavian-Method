import React, { ReactNode } from "react"
import { AiFillEdit } from "react-icons/ai"
import { RiDeleteBinFill } from "react-icons/ri"

export interface AdminColumn<T> {
  title: string
  /** Tailwind width class of the column. */
  width: string
  render: (row: T, index: number) => ReactNode
}

interface AdminTableProps<T> {
  columns: AdminColumn<T>[]
  rows: T[]
  onEdit: (row: T) => void
  onDelete: (row: T) => void
  emptyText?: string
}

const AdminTable = <T extends { _id: string }>({ columns, rows, onEdit, onDelete, emptyText = "No Data Found" }: AdminTableProps<T>) => (
  <div className="flex w-full flex-col flex-wrap overflow-x-auto">
    <div className="flex justify-between gap-20 rounded-t-8 border-1 border-grey-light bg-blue-50 p-20 text-center">
      {columns.map(({ title, width }, index) => <div key={index} className={`${width} truncate text-grey-med`}>{title}</div>)}
      <div className="w-[120px] text-grey-med">Actions</div>
    </div>
    {rows.length === 0 && <div className="m-20 flex text-18 font-bold text-blue md:justify-center">{emptyText}</div>}
    {rows.map((row, rowIndex) => (
      <div key={row._id} className="flex justify-between gap-20 border-b-1 border-grey-light bg-white p-13">
        {columns.map(({ width, render }, index) => (
          <div key={index} className={`${width} text-center text-grey-med`}>{render(row, rowIndex)}</div>
        ))}
        <div className="flex w-[120px] justify-center gap-10">
          <button aria-label="Edit" onClick={() => onEdit(row)}>
            <AiFillEdit className="text-22 text-blue" />
          </button>
          <button aria-label="Delete" onClick={() => onDelete(row)}>
            <RiDeleteBinFill className="text-22 text-red" />
          </button>
        </div>
      </div>
    ))}
  </div>
)

export default AdminTable
