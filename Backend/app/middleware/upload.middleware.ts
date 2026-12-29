import fileUpload from "express-fileupload"

const MEGABYTE = 1024 * 1024

const multipart = (maxFileSize: number, files: number) =>
  fileUpload({ limits: { fileSize: maxFileSize, files }, abortOnLimit: true, safeFileNames: false, uploadTimeout: 0 })

/** Multipart forms sent by patients. Mount after authentication. */
export const patientForm = multipart(10 * MEGABYTE, 1)

/** Media uploads by admins. Files are held in memory, so mount this after authentication only. */
export const adminMedia = multipart(250 * MEGABYTE, 20)
