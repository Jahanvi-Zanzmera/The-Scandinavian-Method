import crypto from "crypto"
import path from "path"

import AWS from "aws-sdk"
import { Request } from "express"
import { UploadedFile } from "express-fileupload"
import validator from "validator"

import config from "../configurations/config"
import { badRequest } from "../exceptions/HttpException"

type MediaKind = "image" | "video"

/** The content type is taken from this list, never from the client. SVG and HTML are excluded because they can run scripts. */
const CONTENT_TYPES: Record<MediaKind, Record<string, string>> = {
  image: { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif", ".webp": "image/webp" },
  video: { ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime", ".avi": "video/x-msvideo" }
}

export const QUESTIONNAIRE_IMAGES = "questionnaire_images"

const s3 = new AWS.S3({
  accessKeyId: config.s3.accessKeyId,
  secretAccessKey: config.s3.secretAccessKey,
  region: config.s3.region
})

export const uploadFile = async (file: UploadedFile, kind: MediaKind, directory?: string): Promise<string> => {
  const extension = path.extname(file.name).toLowerCase()
  const contentType = CONTENT_TYPES[kind][extension]
  if (!contentType) throw badRequest(`Unsupported ${kind} type: ${extension || "unknown"}`)

  const key = [directory, `${crypto.randomUUID()}${extension}`].filter(Boolean).join("/")
  await s3.upload({ Bucket: config.s3.bucket, Key: key, Body: file.data, ContentType: contentType }).promise()
  return `https://${config.s3.bucket}.s3.amazonaws.com/${key}`
}

const firstFile = (req: Request, field: string): UploadedFile | undefined => {
  const file = req.files?.[field]
  return Array.isArray(file) ? file[0] : file
}

export const uploadIfPresent = async (req: Request, field: string, kind: MediaKind): Promise<string | undefined> => {
  const file = firstFile(req, field)
  return file ? await uploadFile(file, kind) : undefined
}

/**
 * Resolves a media field of an update request.
 * New file: its URL. The text "null": null, which clears the field. Existing URL or nothing: undefined, no change.
 */
export const readMediaUpdate = async (req: Request, field: string, kind: MediaKind): Promise<string | null | undefined> => {
  const uploaded = await uploadIfPresent(req, field, kind)
  if (uploaded) return uploaded

  const value: unknown = req.body[field]
  if (value === null || value === "null") return null
  if (value === undefined || value === "" || (typeof value === "string" && validator.isURL(value))) return undefined
  throw badRequest(`${field} has to be a file or an existing URL`)
}

/** Uploads every file of the request and returns the URLs in order. */
export const uploadAllImages = async (req: Request, directory: string): Promise<string[]> => {
  const files = Object.values(req.files ?? {}).flat()
  return await Promise.all(files.map(async (file) => await uploadFile(file, "image", directory)))
}
