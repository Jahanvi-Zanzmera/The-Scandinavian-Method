import { useRouter } from "next/router"
import React, { useEffect, useRef } from "react"

import { completeAdminLogin } from "@/api/auth"
import OnboardingContent from "@/components/onboarding/OnboardingContent"
import OnboardingTop from "@/components/onboarding/OnboardingTop"
import WrapperPage from "@/components/wrapper/WrapperPage"
import { useSession } from "@/contexts/SessionContext"
import { ROUTES } from "@/libs/constants"

/** Opened from the admin login email. */
const CheckAuthentication = () => {
  const router = useRouter()
  const { startSession } = useSession()
  const isStarted = useRef(false)

  useEffect(() => {
    // The link works only once, so it must not be sent again when this component renders again
    if (!router.isReady || isStarted.current) return
    isStarted.current = true

    const authenticate = async () => {
      const result = await completeAdminLogin(String(router.query.email), String(router.query.token))
      if (!result) return await router.push(ROUTES.ADMIN.LOGIN)
      startSession(result.data, result.data.accessToken)
      return await router.push(ROUTES.ADMIN.BASE)
    }
    void authenticate()
  }, [router, startSession])

  return (
    <WrapperPage>
      <div className="flex h-full w-full flex-col gap-30 sm:gap-40 md:gap-60">
        <OnboardingTop />
        <OnboardingContent>
          <div className="flex w-full flex-grow items-center justify-center text-center">
            <h2 className="text-26 md:text-32">Authenticating, Please wait..</h2>
          </div>
        </OnboardingContent>
      </div>
    </WrapperPage>
  )
}

export default CheckAuthentication
