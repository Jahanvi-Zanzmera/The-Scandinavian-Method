import { get, post, send } from "@/api/client"
import { PaymentIntentInterface, ProductInterface, ReportInterface } from "@/libs/interfaces"

/** The only endpoint that answers with a plain list. */
export const listProducts = (token: string) => send<ProductInterface[]>("get", "/financial", { token })

export const createCheckout = (data: { paymentType: "ONE_TIME_PURCHASE" | "SUBSCRIPTION", priceId: string }, token: string) =>
  post<{ intent: PaymentIntentInterface }>("/financial/checkout", { data, token })

/** `days` selects a progress report. Without it, the first report is returned. */
export const getReport = (token: string, days?: number) =>
  get<ReportInterface>("/questionnaire/generateReportBlock", { params: { days }, token })
