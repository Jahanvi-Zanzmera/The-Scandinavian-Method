import React, { ReactNode } from "react"
import { BsPlusLg } from "react-icons/bs"

import AdminDropdown from "@/components/admin/general/AdminDropdown"
import AdminInput from "@/components/admin/general/AdminInput"
import AdminTable, { AdminColumn } from "@/components/admin/general/AdminTable"
import { Pagination } from "@/components/pagination/Pagination"
import { ALL, AdminSearch, PAGE_SIZE } from "@/hooks/useAdminSearch"
import Loader from "@/views/Loader"

const BUTTON = "flex items-center justify-center rounded-8 bg-blue py-15 px-30 font-bold text-white"

interface AdminListProps<T> {
  search: AdminSearch<T>
  columns: AdminColumn<T>[]
  filterOptions: string[]
  filterPlaceholder?: string
  sortOptions?: string[]
  addTitle?: string
  emptyText?: string
  /** More buttons next to the add button. */
  actions?: ReactNode
  onAdd: () => void
  onEdit: (row: T) => void
  onDelete: (row: T) => void
}

const AdminList = <T extends { _id: string }>(props: AdminListProps<T>) => {
  const { search, columns, filterOptions, filterPlaceholder = "Filter", sortOptions = [], addTitle = "Add New", actions } = props
  const { query, change, rows, total, totalPages, loading } = search

  return (
    <div className="m-20 flex flex-col gap-20 pb-100 md:m-40">
      <div className="flex w-full flex-col gap-10 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div className="flex flex-col gap-10 lg:flex-row">
          <button className={BUTTON} onClick={props.onAdd}>
            <BsPlusLg /> &nbsp; {addTitle}
          </button>
          {actions}
        </div>
        <div className="flex w-auto flex-wrap gap-10">
          {sortOptions.length > 0 && (
            <div className="w-full lg:w-250">
              <AdminDropdown handler={(sort) => change({ sort })} options={sortOptions} placeholder="Sort" value={query.sort} />
            </div>
          )}
          <div className="w-full lg:w-250">
            <AdminDropdown
              handler={(filter) => change({ filter })}
              options={[...filterOptions, ALL]}
              placeholder={filterPlaceholder}
              value={query.filter}
            />
          </div>
          <div className="w-full lg:w-400">
            <AdminInput handler={(searchString) => change({ searchString })} placeholder="Search" value={query.searchString} />
          </div>
        </div>
      </div>
      {loading ? (
        <Loader />
      ) : (
        <>
          <AdminTable columns={columns} emptyText={props.emptyText} rows={rows} onDelete={props.onDelete} onEdit={props.onEdit} />
          {totalPages >= 1 && (
            <Pagination
              handlePagination={(page) => change({ page })}
              page={query.page}
              perPage={PAGE_SIZE}
              total={total}
              totalPages={totalPages}
            />
          )}
        </>
      )}
    </div>
  )
}

export default AdminList
