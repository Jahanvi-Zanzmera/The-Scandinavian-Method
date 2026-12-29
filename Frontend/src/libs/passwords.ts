const MIN_PASSWORD_LENGTH = 8

/** The same rule as the API: 8 characters, with letters and numbers. */
export const isValidPassword = (password: string): boolean =>
  password.length >= MIN_PASSWORD_LENGTH && /\d/.test(password) && /[A-Za-z]/.test(password)
