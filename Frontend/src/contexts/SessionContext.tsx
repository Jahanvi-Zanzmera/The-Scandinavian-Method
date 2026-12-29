import { useRouter } from "next/router"
import React, { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react"
import { useCookies } from "react-cookie"

import { COOKIE, ROUTES } from "@/libs/constants"
import { SessionUser, UserInterface } from "@/libs/interfaces"

interface Session {
  token: string
  user: SessionUser | null
  startSession: (user: UserInterface, token: string) => void
  /** Updates the stored role and payment state after they changed on the server. */
  refreshUser: (user: UserInterface) => void
  logout: () => void
}

const SessionContext = createContext<Session | undefined>(undefined)

const toSessionUser = ({ _id, role, isPaid }: UserInterface): SessionUser => ({ id: _id, role, isPaid })

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter()
  const [cookies, setCookie, removeCookie] = useCookies(["token", "user"])
  const [user, setUser] = useState<SessionUser | null>(cookies.user ?? null)
  const [token, setToken] = useState<string>(cookies.token ?? "")

  const refreshUser = useCallback((account: UserInterface) => {
    setUser(toSessionUser(account))
    setCookie("user", toSessionUser(account), COOKIE)
  }, [setCookie])

  const startSession = useCallback((account: UserInterface, accessToken: string) => {
    refreshUser(account)
    setToken(accessToken)
    setCookie("token", accessToken, COOKIE)
  }, [refreshUser, setCookie])

  const logout = useCallback(() => {
    setUser(null)
    setToken("")
    removeCookie("user", COOKIE)
    removeCookie("token", COOKIE)
    void router.push(ROUTES.LOGIN)
  }, [removeCookie, router])

  const session = useMemo(
    () => ({ token, user, startSession, refreshUser, logout }),
    [token, user, startSession, refreshUser, logout]
  )
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}

export const useSession = (): Session => {
  const session = useContext(SessionContext)
  if (!session) throw new Error("useSession must be used inside SessionProvider")
  return session
}
