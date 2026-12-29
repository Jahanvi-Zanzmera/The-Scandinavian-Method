let pendingEmail = ""

/** Keeps the address in memory only, for the page that offers to resend the login link. */
export const rememberAdminEmail = (email: string) => { pendingEmail = email }

export const recallAdminEmail = () => pendingEmail
