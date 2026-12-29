import React from "react"

import AdminButtonLoading from "@/components/admin/general/AdminButtonLoading"

const SubmitButton = ({ title, loading }: { title: string, loading: boolean }) =>
  loading ? (
    <AdminButtonLoading />
  ) : (
    <button className="tr flex h-56 w-full items-center justify-center rounded-8 bg-blue text-16 font-semibold text-white" type="submit">
      {title}
    </button>
  )

export default SubmitButton
