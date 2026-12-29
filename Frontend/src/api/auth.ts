import { get, post } from "@/api/client"
import { UserInterface } from "@/libs/interfaces"

interface Credentials {
  email: string
  password: string
}

interface Registration extends Credentials {
  firstName: string
  lastName: string
  age: string
}

export const login = (data: Credentials) => post<{ token: string, user: UserInterface }>("/auth/login", { data })

export const registerPatient = (data: Registration) => post<{ message: string }>("/auth/register", { data })

export const startAdminLogin = (data: Credentials) => post<void>("/auth/adminLogin", { data })

export const resendAdminLogin = (email: string) => post<void>("/auth/resendAdminLogin", { data: { email } })

export const completeAdminLogin = (email: string, loginToken: string) =>
  get<UserInterface & { accessToken: string }>(
    `/auth/checkAuthentication/${encodeURIComponent(email)}/${encodeURIComponent(loginToken)}`
  )

export const forgotPassword = (email: string) => post<void>("/auth/forgot-password", { data: { email } })

export const resetPassword = (password: string, resetToken: string) =>
  post<void>(`/auth/reset-password/${encodeURIComponent(resetToken)}`, { data: { password } })
