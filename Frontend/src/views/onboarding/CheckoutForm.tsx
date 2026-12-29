import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { useRouter } from "next/router"
import React, { FormEvent, useState } from "react"
import { toast } from "react-toastify"

import AdminButtonLoading from "@/components/admin/general/AdminButtonLoading"
import { ROUTES } from "@/libs/constants"

/** Collects the card with Stripe Elements, so card data never reaches our own servers. */
const CheckoutForm = ({ isOneTime }: { isOneTime: boolean }) => {
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!stripe || !elements) return

    setLoading(true)
    const { error } = isOneTime
      ? await stripe.confirmPayment({ elements, redirect: "if_required" })
      : await stripe.confirmSetup({ elements, redirect: "if_required" })
    setLoading(false)

    if (error) toast.error(error.message ?? "The payment could not be completed.")
    else await router.push(ROUTES.REPORT)
  }

  return (
    <form className="w-full" onSubmit={onSubmit}>
      <PaymentElement />
      {loading ? (
        <AdminButtonLoading />
      ) : (
        <button className="flex h-44 w-full items-center justify-center rounded-8 bg-blue text-white sm:mt-30" disabled={!stripe}>
          Submit
        </button>
      )}
    </form>
  )
}

export default CheckoutForm
