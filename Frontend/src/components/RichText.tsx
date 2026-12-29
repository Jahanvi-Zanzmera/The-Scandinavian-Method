import React, { useEffect, useState } from "react"

import { sanitizeHtml } from "@/libs/sanitize"

/** The only place that renders stored HTML. Sanitises it first. */
const RichText = ({ html, className }: { html?: string | null, className?: string }) => {
  const [safeHtml, setSafeHtml] = useState("")

  useEffect(() => {
    setSafeHtml(sanitizeHtml(html ?? ""))
  }, [html])

  return <div className={className} dangerouslySetInnerHTML={{ __html: safeHtml }} />
}

export default RichText
