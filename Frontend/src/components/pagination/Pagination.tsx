import React from "react"

interface PaginationProps {
  page: number
  totalPages: number
  perPage: number
  total: number
  handlePagination: (page: number) => void
}

export const Pagination = ({ page, totalPages, perPage, total, handlePagination }: PaginationProps) => (
  <div className="flex flex-wrap items-center justify-end gap-5 pt-20">
    <div className="mr-10 font-bold text-gray-500">
      {total === 0 ? 0 : (page - 1) * perPage + 1}-{Math.min(page * perPage, total)} Result of {total}
    </div>
    {Array.from({ length: totalPages }, (_unused, index) => index + 1).map((number) => (
      <button
        key={number}
        className={`flex h-40 w-40 items-center justify-center rounded-4 border-1 border-grey-light ${
          page === number ? "cursor-default bg-grey-light" : "bg-white"
        }`}
        disabled={page === number}
        onClick={() => handlePagination(number)}
      >
        {number}
      </button>
    ))}
  </div>
)
