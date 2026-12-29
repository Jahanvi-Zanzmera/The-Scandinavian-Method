import { Elements } from "@stripe/react-stripe-js"
import { loadStripe, Stripe } from "@stripe/stripe-js"
import Image from "next/image"
import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"

import CheckoutForm from "./CheckoutForm"

import { createCheckout, listProducts } from "@/api/billing"
import AdminButtonLoading from "@/components/admin/general/AdminButtonLoading"
import OnboardingTop from "@/components/onboarding/OnboardingTop"
import PaymentOption from "@/components/payment/PaymentOption"
import WrapperPage from "@/components/wrapper/WrapperPage"
import { useSession } from "@/contexts/SessionContext"
import { ROUTES, STRIPE_KEY } from "@/libs/constants"
import { formatAmount } from "@/libs/helpers"
import { PaymentIntentInterface, PriceInterface, ProductInterface } from "@/libs/interfaces"
import Loader from "@/views/Loader"


let stripePromise: Promise<Stripe | null> | undefined

/** Stripe is loaded once, and only when the user continues to the payment. */
const getStripe = () => {
  stripePromise ??= loadStripe(STRIPE_KEY)
  return stripePromise
}

interface ProductListProps {
  products: ProductInterface[]
  selected?: PriceInterface
  onSelect: (price: PriceInterface) => void
}

const ProductList = ({ products, selected, onSelect }: ProductListProps) => (
  <div className="flex w-full items-center gap-12 sm:gap-30">
    {products.map(({ id, name, active, price }) => active && price && (
      <PaymentOption
        key={id}
        billed={price.recurring?.interval ?? "One-Time"}
        handler={() => onSelect(price)}
        price={`${formatAmount(price.unit_amount)} ${price.currency.toUpperCase()}`}
        selected={price.id === selected?.id}
        title={name}
      />
    ))}
  </div>
)

const Payment = () => {
  const router = useRouter()
  const { token } = useSession()
  const [products, setProducts] = useState<ProductInterface[]>([])
  const [price, setPrice] = useState<PriceInterface>()
  const [intent, setIntent] = useState<PaymentIntentInterface>()
  const [loading, setLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const isOneTime = price?.type === "one_time"

  useEffect(() => {
    const load = async () => {
      setProducts((await listProducts(token)) ?? [])
      setLoading(false)
    }
    void load()
  }, [token])

  const onContinue = async () => {
    if (!price) return
    setIsCreating(true)
    const result = await createCheckout({ paymentType: isOneTime ? "ONE_TIME_PURCHASE" : "SUBSCRIPTION", priceId: price.id }, token)
    setIntent(result?.data.intent)
    setIsCreating(false)
  }

  const renderSelection = () => (
    <>
      <div className="mb-34 w-full text-24 font-bold text-blue sm:text-36">Get complete access to the 90-days program</div>
      <ProductList products={products} selected={price} onSelect={setPrice} />
      {isCreating ? (
        <AdminButtonLoading />
      ) : (
        <button
          className={`flex h-44 w-full items-center justify-center rounded-8 bg-blue text-white sm:mt-30 ${
            price ? "cursor-pointer" : "cursor-not-allowed opacity-25"
          }`}
          disabled={!price}
          onClick={onContinue}
        >
          Continue
        </button>
      )}
    </>
  )

  return (
    <WrapperPage>
      <div className="flex h-full w-full flex-col gap-30 sm:gap-40 md:gap-60">
        <OnboardingTop handler={() => router.push(ROUTES.HOME)} />
        {loading ? (
          <Loader />
        ) : (
          <div className="flex w-full flex-grow flex-col overflow-hidden sm:flex-grow-0 sm:rounded-10 sm:bg-white">
            <Image
              alt=""
              className="relative mb-20 flex min-h-[160px] w-full object-cover object-right sm:mb-0 md:object-center"
              src="/img/banner.png"
              fill
            />
            <div className="mb-20 flex w-full flex-grow flex-col sm:flex-grow-0 sm:p-30 md:p-40 lg:p-60">
              {intent ? (
                <Elements options={{ clientSecret: intent.client_secret }} stripe={getStripe()}>
                  <CheckoutForm isOneTime={isOneTime} />
                </Elements>
              ) : (
                renderSelection()
              )}
            </div>
          </div>
        )}
      </div>
    </WrapperPage>
  )
}

export default Payment
