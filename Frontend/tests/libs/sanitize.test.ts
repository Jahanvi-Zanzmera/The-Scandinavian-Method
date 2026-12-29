/** @jest-environment jsdom */
import { sanitizeHtml } from "@/libs/sanitize"

it("keeps formatting", () => {
  expect(sanitizeHtml("<p style=\"color: red\"><strong>Hello</strong></p>")).toContain("<strong>Hello</strong>")
})

it.each([
  ["scripts", "<script>alert(1)</script>"],
  ["event handlers", "<img src=\"x\" onerror=\"alert(1)\">"],
  ["script links", "<a href=\"javascript:alert(1)\">x</a>"],
  ["frames of other sites", "<iframe src=\"https://evil.example/alert\"></iframe>"],
  ["frames with inline content", "<iframe srcdoc=\"<script>alert(1)</script>\"></iframe>"],
  ["login forms", "<form action=\"https://evil.example/alert\"><input name=\"password\"></form>"]
])("removes %s", (_name, html) => {
  expect(sanitizeHtml(html)).not.toMatch(/alert|evil|<form|<input|<iframe/)
})

it("keeps embedded videos of known hosts", () => {
  expect(sanitizeHtml("<iframe src=\"https://www.youtube.com/embed/abc\"></iframe>")).toContain("https://www.youtube.com/embed/abc")
})

it("protects links that open a new window", () => {
  expect(sanitizeHtml("<a href=\"https://example.com\" target=\"_blank\">x</a>")).toContain("noopener noreferrer")
})
