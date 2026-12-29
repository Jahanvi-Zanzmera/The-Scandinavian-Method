import { get, put } from "@/api/client"
import { StatisticsInterface, UserInterface } from "@/libs/interfaces"

export const getStatistics = (token: string) => get<StatisticsInterface>("/stats", { token })

/** Times are Unix timestamps in seconds. The result is in the smallest currency unit. */
export const getRevenue = (startTime: string, endTime: string, token: string) =>
  get<number>("/stats/getRevenueInfo", { params: { startTime, endTime }, token })

export const getUser = (id: string, token: string) => get<UserInterface>(`/user/${id}`, { token })

export const updateUser = (id: string, data: { firstName: string, lastName: string, age: string }, token: string) =>
  put<UserInterface>(`/user/${id}`, { data, token })
