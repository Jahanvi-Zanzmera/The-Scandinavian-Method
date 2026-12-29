import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"
import { toast } from "react-toastify"

import { resendAdminLogin } from "@/api/auth"
import Overlay from "@/components/overlay/Overlay"
import WrapperOverlay from "@/components/wrapper/WrapperOverlay"
import { ROUTES } from "@/libs/constants"
import { recallAdminEmail } from "@/libs/pendingAdminLogin"
import IconVerification from "@/public/img/verification.svg"

const RESEND_DELAY_SECONDS = 30

const EmailLogin = () => {
  const router = useRouter()
  const [countDown, setCountDown] = useState(RESEND_DELAY_SECONDS)

  useEffect(() => {
    if (!recallAdminEmail()) void router.push(ROUTES.ADMIN.LOGIN)
    // Only checked when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (countDown === 0) return
    const timer = setTimeout(() => setCountDown(countDown - 1), 1000)
    return () => clearTimeout(timer)
  }, [countDown])

  const onResendEmail = async () => {
    if (!(await resendAdminLogin(recallAdminEmail()))) return
    setCountDown(RESEND_DELAY_SECONDS)
    toast.success("Email sent successfully")
  }

  return (
    <WrapperOverlay>
      <Overlay
        button={
          <div className="flex justify-center gap-5 font-bold text-gray-400">
            <button className={countDown > 0 ? "" : "text-blue"} disabled={countDown > 0} onClick={onResendEmail}>
              Resend email
            </button>
            {countDown > 0 && <div>({countDown}s)</div>}
          </div>
        }
        icon={<IconVerification />}
        text="For your security, we want to make sure it is you trying to login. Follow the instruction sent to your email to continue"
        title="Admin Verification"
      />
    </WrapperOverlay>
  )
}

export default EmailLogin
