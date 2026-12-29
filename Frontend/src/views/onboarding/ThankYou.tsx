import Link from "next/link"
import { useRouter } from "next/router"
import React from "react"

import OnboardingContent from "@/components/onboarding/OnboardingContent"
import OnboardingTop from "@/components/onboarding/OnboardingTop"
import WrapperPage from "@/components/wrapper/WrapperPage"
import { ROUTES } from "@/libs/constants"

const ThankYou = () => {
  const router = useRouter()

  return (
    <>
      <WrapperPage>
        <div className="flex h-full w-full flex-col gap-30 sm:gap-40 md:gap-60">
          <OnboardingTop handler={() => router.push(ROUTES.HOME)} />
          <OnboardingContent>
            <div className="flex h-full w-full flex-col items-center justify-center gap-16 px-20 ">
              <div className="mt-40 text-32 font-bold text-blue">Thank you for your time and patience</div>
              <div className="mt-40 text-center text-22 text-gray-600">
                <Link className="mt-40 text-22 text-blue" href={ROUTES.PAYMENT}>
                  click here &nbsp;
                </Link>
                for payment and assessment results.
              </div>
            </div>
          </OnboardingContent>
        </div>
      </WrapperPage>
    </>
  )
}

export default ThankYou
