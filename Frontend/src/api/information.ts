import { get, post, put } from "@/api/client"
import { InformationInterface } from "@/libs/interfaces"

const createInformationApi = (base: string, name: string) => ({
  retrieve: (token: string) => get<InformationInterface | null>(`/${base}/retrieve${name}`, { token }),
  create: (information: string, token: string) => post<InformationInterface>(`/${base}/create${name}`, { data: { information }, token }),
  update: (id: string, information: string, token: string) =>
    put<InformationInterface>(`/${base}/update${name}/${id}`, { data: { information }, token })
})

export type InformationApi = ReturnType<typeof createInformationApi>

export const nutritionInformation = createInformationApi("nutritionInformation", "NutritionInformation")
export const exerciseInformation = createInformationApi("exerciseInformation", "ExerciseInformation")
