import React from "react"

import Overlay from "@/components/overlay/Overlay"
import WrapperOverlay from "@/components/wrapper/WrapperOverlay"
import IconLock from "@/public/img/lock.svg"

const EmailVerification = () => (
  <WrapperOverlay>
    <Overlay
      icon={<IconLock />}
      text="A confirmation link has been sent to your email address. Follow the instructions to verify your email"
      title="Email verification"
    />
  </WrapperOverlay>
)

export default EmailVerification
