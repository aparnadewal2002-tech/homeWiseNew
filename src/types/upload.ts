export const UPLOAD_MAX_BYTES = 50 * 1024 * 1024

export const UPLOAD_ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'video/mp4',
] as const

export type UploadMimeType = (typeof UPLOAD_ALLOWED_MIME_TYPES)[number]

export type PresignUploadRequest = {
  jobId: string
  filename: string
  contentType: string
  fileSize: number
}

export type PresignUploadResponse = {
  uploadUrl: string
  key: string
  publicUrl: string
  expiresAt: string
}

export type UploadItemStatus =
  | 'idle'
  | 'validating'
  | 'presigning'
  | 'uploading'
  | 'done'
  | 'error'

export type UploadItemState = {
  id: string
  file: File
  status: UploadItemStatus
  progress: number
  publicUrl?: string
  error?: string
}

export type UploadValidationErrorCode =
  | 'FILE_TOO_LARGE'
  | 'INVALID_TYPE'
  | 'EMPTY_FILE'

export class UploadValidationError extends Error {
  code: UploadValidationErrorCode

  constructor(message: string, code: UploadValidationErrorCode) {
    super(message)
    this.name = 'UploadValidationError'
    this.code = code
  }
}
