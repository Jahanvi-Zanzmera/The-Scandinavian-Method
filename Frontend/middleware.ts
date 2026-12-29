import { NextRequest, NextResponse } from "next/server"

import { resolveRedirect } from "@/libs/access"
import { SessionUser } from "@/libs/interfaces"

/** The cookie can be edited by the visitor, so invalid content counts as logged out. */
const readUser = (request: NextRequest): SessionUser | null => {
  if (!request.cookies.get("token")?.value) return null
  try {
    const user: unknown = JSON.parse(request.cookies.get("user")?.value ?? "")
    return user && typeof user === "object" ? (user as SessionUser) : null
  } catch {
    return null
  }
}

export default function middleware(request: NextRequest) {
  const redirect = resolveRedirect(request.nextUrl.pathname, readUser(request))
  return redirect ? NextResponse.redirect(new URL(redirect, request.url)) : NextResponse.next()
}

export const config = { matcher: ["/((?!_next/|img/|.*\\.[a-z0-9]+$).*)"] }
