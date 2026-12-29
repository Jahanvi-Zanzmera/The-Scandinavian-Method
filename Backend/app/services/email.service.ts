import sendGridMail from "@sendgrid/mail"
import validator from "validator"

import config from "../configurations/config"

if (config.sendGrid.apiKey) sendGridMail.setApiKey(config.sendGrid.apiKey)

const send = async (to: string, subject: string, html: string) => {
  await sendGridMail.send({ to, from: config.sendGrid.from, subject, html })
}

const SIGNATURE = "<p>Best regards,<br>The Scandinavian Method Team</p>"

const greeting = (firstName?: string) => `<p>Hi ${validator.escape(firstName ?? "")},</p>`

const sendAdminLoginLink = async (email: string, token: string) => {
  const url = `${config.clients.admin}/auth/checkAuthentication/${encodeURIComponent(email)}/${token}`
  await send(email, "Verify your account", `
    <p>Hi</p>
    <p>Please click on the following <a href="${url}">link</a> to verify your account.</p>
    <p>If you did not request this, please ignore this email.</p>`)
}

const sendEmailVerification = async (email: string, firstName: string, token: string) => {
  const url = `${config.server.publicUrl}/auth/verify/${token}`
  await send(email, "Confirm Your Email to Begin Your Journey", `
    ${greeting(firstName)}
    <p>Welcome to The Scandinavian Method! We’re excited to help you take the first step toward a migraine-free life.</p>
    <p>Before we can start, we need to make sure we have the correct email address. Please confirm your email by clicking the link below:</p>
    <p><a href="${url}">${url}</a></p>
    <p>By confirming your email, you’ll gain access to personalized resources, expert advice, and support that are essential for reducing the frequency and intensity of your migraines.</p>
    <p>This small step is crucial in ensuring you receive all the tools and information you need. Thank you for taking the time to do this—we’re here to support you every step of the way.</p>
    <p><b>Disclaimer: </b>Please note that our program offers general wellness advice and is not a substitute for professional medical care. We are not licensed healthcare providers outside Norway. Always consult with your healthcare provider before making any changes to your health regimen.</p>
    ${SIGNATURE}`)
}

const sendPasswordReset = async (email: string, firstName: string, token: string) => {
  const url = `${config.clients.app}/reset-password/${token}`
  await send(email, "Password change request", `
    ${greeting(firstName)}
    <p>No stress! Remembering passwords can be pain in the neck - which for some is a trigger and for some it is a symptom of migraine. Let’s get you back on track so you can continue your journey to a migraine-free life.</p>
    <p>Click the link below to reset your password:</p>
    <p><a href="${url}">${url}</a></p>
    <p>Remember, passwords are like toothbrushes – you should change them often and never share them with anyone else!</p>
    ${SIGNATURE}`)
}

const sendPasswordChanged = async (email: string, firstName: string) => {
  await send(email, "Your password has been changed", `
    ${greeting(firstName)}
    <p>This is a confirmation that the password for your account has just been changed.</p>
    <p>If you did not make this change, please contact our support team immediately.</p>
    ${SIGNATURE}`)
}

export default { sendAdminLoginLink, sendEmailVerification, sendPasswordReset, sendPasswordChanged }
