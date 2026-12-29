import React, { ReactNode } from "react"

import OnboardingContent from "@/components/onboarding/OnboardingContent"
import OnboardingTop from "@/components/onboarding/OnboardingTop"
import WrapperPage from "@/components/wrapper/WrapperPage"

/** Shared layout of the login, registration and password pages: title and links next to a form. */
const AuthLayout = ({ title, links, children }: { title: ReactNode, links?: ReactNode, children: ReactNode }) => (
  <WrapperPage>
    <div className="flex h-full w-full flex-col gap-30 sm:gap-40 md:gap-60">
      <OnboardingTop />
      <OnboardingContent>
        <div className="relative flex w-full flex-grow items-center">
          <div className="grid h-full w-full grid-cols-1 items-center justify-between gap-20 sm:gap-36 lg:grid-cols-2 lg:gap-100">
            <div className="w-full">
              <h1 className="mb-16 text-40 font-bold leading-[110%] text-blue-dark">{title}</h1>
              {links}
            </div>
            {children}
          </div>
        </div>
      </OnboardingContent>
    </div>
  </WrapperPage>
)

export default AuthLayout
