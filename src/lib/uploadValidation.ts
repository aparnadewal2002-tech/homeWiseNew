import {
  UPLOAD_ALLOWED_MIME_TYPES,
  UPLOAD_MAX_BYTES,
  UploadValidationError,
  type UploadMimeType,
} from '@/types/upload'

const EXTENSION_TO_MIME: Record<string, UploadMimeType> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jfif: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  mp4: 'video/mp4',
}

function resolveMimeType(file: File): string | null {
  const normalizedType = file.type.toLowerCase()

  if (
    UPLOAD_ALLOWED_MIME_TYPES.includes(normalizedType as UploadMimeType)
  ) {
    return normalizedType
  }

  const extension = file.name.split('.').pop()?.toLowerCase()
  if (!extension) {
    return null
  }

  return EXTENSION_TO_MIME[extension] ?? null
}

export function validateUploadFile(file: File): UploadMimeType {
  if (file.size <= 0) {
    throw new UploadValidationError('File is empty.', 'EMPTY_FILE')
  }

  if (file.size > UPLOAD_MAX_BYTES) {
    throw new UploadValidationError(
      'File is too large. Maximum size is 50MB.',
      'FILE_TOO_LARGE',
    )
  }

  const mimeType = resolveMimeType(file)

  if (!mimeType) {
    throw new UploadValidationError(
      'Unsupported file type. Use JPEG, PNG, WebP, HEIC, or MP4.',
      'INVALID_TYPE',
    )
  }

  return mimeType as UploadMimeType
}

export const UPLOAD_ACCEPT_ATTRIBUTE =
  'image/jpeg,image/png,image/webp,image/heic,video/mp4,.jpg,.jpeg,.jfif,.png,.webp,.heic,.mp4'
