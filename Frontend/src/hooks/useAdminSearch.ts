import { useCallback, useEffect, useState } from "react"

import { PagedResponse } from "@/api/client"

export const PAGE_SIZE = 10
export const ALL = "All"

// Shared, because a new object on every render would start a new search
const NO_SORT_FIELDS = {}

export interface AdminSearchParams {
  pageNo: number
  perPage: number
  searchString: string
  sortField: string
  /** The selected filter option, or empty for all. */
  filter: string
}

/**
 * State of an admin list: page, search text, filter and sorting.
 * `sortFields` maps the option shown to the user to the database field.
 * `load` and `sortFields` must stay the same between renders, because a change starts a new search.
 */
export const useAdminSearch = <T>(
  load: (params: AdminSearchParams) => Promise<PagedResponse<T> | undefined>,
  sortFields: Record<string, string> = NO_SORT_FIELDS
) => {
  const [query, setQuery] = useState({ page: 1, searchString: "", filter: "", sort: "" })
  const [result, setResult] = useState<{ rows: T[], totalPages: number, total: number }>({ rows: [], totalPages: 0, total: 0 })
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    // A slow answer to an older search must not replace a newer one
    let isCurrent = true
    const search = async () => {
      setLoading(true)
      const response = await load({
        pageNo: query.page,
        perPage: PAGE_SIZE,
        searchString: query.searchString,
        sortField: sortFields[query.sort] ?? "",
        filter: query.filter === ALL ? "" : query.filter
      })
      if (!isCurrent) return
      if (response) setResult({ rows: response.data, totalPages: response.totalPages, total: response.totalQuestions })
      setLoading(false)
    }
    void search()
    return () => { isCurrent = false }
  }, [load, query, sortFields, version])

  const change = (changes: Partial<typeof query>) => setQuery({ ...query, page: 1, ...changes })
  const reload = useCallback(() => setVersion((current) => current + 1), [])

  return { ...result, query, change, loading, reload }
}

export type AdminSearch<T> = ReturnType<typeof useAdminSearch<T>>
