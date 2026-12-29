import Link from "next/link"
import React from "react"

const AuthLink = ({ question, label, href }: { question: string, label: string, href: string }) => (
  <p className="mb-0 font-semibold text-grey-dark">
    {question} <Link className="text-blue" href={href}>{label}</Link>
  </p>
)

export default AuthLink
