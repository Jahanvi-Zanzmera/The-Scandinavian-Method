import DOMPurify from "dompurify"

const VIDEO_HOSTS = ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"]

const isAllowedVideo = (url: string | null) => {
  try {
    const { protocol, hostname } = new URL(url ?? "")
    return protocol === "https:" && VIDEO_HOSTS.includes(hostname)
  } catch {
    return false
  }
}

let isConfigured = false

/** The text editor can embed videos, so frames are kept for known video hosts only. */
const configure = () => {
  DOMPurify.addHook("uponSanitizeElement", (node, { tagName }) => {
    if (tagName === "iframe" && !isAllowedVideo((node as Element).getAttribute("src"))) node.parentNode?.removeChild(node)
  })
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A" && node.getAttribute("target") === "_blank") node.setAttribute("rel", "noopener noreferrer")
  })
  isConfigured = true
}

/** Removes everything from stored rich text that could run code. Needs a browser, so the server renders nothing. */
export const sanitizeHtml = (html: string): string => {
  if (typeof window === "undefined") return ""
  if (!isConfigured) configure()
  return DOMPurify.sanitize(html, { ADD_TAGS: ["iframe"], ADD_ATTR: ["allowfullscreen", "frameborder", "target"], FORBID_TAGS: ["form", "input", "button", "style"] })
}
