/**
 * S2-03 presigned storage upload (Praveen).
 *
 * Per photo:
 *   1. POST /api/uploads/presign  — Bearer Clerk JWT, body { jobId, filename, contentType, fileSize }
 *   2. PUT file → uploadUrl       — browser → S3/R2 (file never hits Homewise API)
 *   3. Use publicUrl in POST /api/jobs { photoUrls, description, jobId? }
 *
 * Response fields: uploadUrl, key, publicUrl, expiresAt
 * (API may wrap them in { success, data } — normalizePresignResponse handles both.)
 *
 * Types: jpeg, png, webp, heic, mp4 — max 50MB.
 */
import { apiFetch, buildApiUrl } from '@/lib/apiClient'
import { validateUploadFile } from '@/lib/uploadValidation'
import type { PresignUploadRequest, PresignUploadResponse } from '@/types/upload'

const PRESIGN_PATH = '/api/uploads/presign'
const DIRECT_UPLOAD_PATH = '/api/uploads/direct'
const PUT_TIMEOUT_MS = 5 * 60 * 1000

/**
 * When bucket CORS blocks browser PUT, retry via POST /api/uploads/direct (dev only).
 * Production builds use presign→PUT only unless VITE_UPLOAD_DIRECT_FALLBACK=true.
 */
const ENABLE_DIRECT_FALLBACK =
  import.meta.env.DEV || import.meta.env.VITE_UPLOAD_DIRECT_FALLBACK === 'true'

function storageCorsBlockedError(): Error {
  return new Error(
    'Photo upload blocked: storage bucket needs CORS for PUT from this site (e.g. http://localhost:5173). After merge, ops will configure the bucket.',
  )
}

/** Thrown when the browser blocks PUT to S3/R2 (typically missing bucket CORS). */
export class CrossOriginUploadError extends Error {
  constructor() {
    super('CROSS_ORIGIN_UPLOAD_BLOCKED')
    this.name = 'CrossOriginUploadError'
  }
}

export function isLikelyCrossOriginUploadFailure(error: unknown): boolean {
  if (error instanceof CrossOriginUploadError) {
    return true
  }

  if (!(error instanceof Error)) {
    return false
  }

  return (
    error.message === 'Storage upload failed. Check your connection and try again.' ||
    /browser blocked/i.test(error.message) ||
    /bucket cors/i.test(error.message) ||
    /CROSS_ORIGIN_UPLOAD_BLOCKED/i.test(error.message) ||
    /failed to fetch/i.test(error.message) ||
    /networkerror/i.test(error.message)
  )
}

const UPLOAD_URL_KEYS = [
  'uploadUrl',
  'upload_url',
  'uploadURL',
  'signedUrl',
  'signed_url',
  'presignedUrl',
  'presigned_url',
  'putUrl',
  'put_url',
  'url',
] as const

const PUBLIC_URL_KEYS = [
  'publicUrl',
  'public_url',
  'publicURL',
  'cdnUrl',
  'cdn_url',
  'fileUrl',
  'file_url',
  'readUrl',
  'read_url',
  'accessUrl',
  'access_url',
  'location',
] as const

const KEY_KEYS = [
  'key',
  'objectKey',
  'object_key',
  's3Key',
  's3_key',
  'fileKey',
  'file_key',
  'path',
] as const

const EXPIRES_KEYS = ['expiresAt', 'expires_at', 'expiry', 'expiration'] as const

const WRAPPER_KEYS = [
  'data',
  'result',
  'upload',
  'presign',
  'payload',
  'body',
  'urls',
  'presignedPost',
  'presigned',
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function pickString(
  source: Record<string, unknown>,
  keys: readonly string[],
): string | undefined {
  for (const key of keys) {
    const value = source[key]

    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }
  }

  const lowerEntries = Object.entries(source).map(
    ([entryKey, entryValue]) => [entryKey.toLowerCase(), entryValue] as const,
  )

  for (const key of keys) {
    const match = lowerEntries.find(([entryKey]) => entryKey === key.toLowerCase())

    if (match && typeof match[1] === 'string' && match[1].trim()) {
      return match[1].trim()
    }
  }

  return undefined
}

function unwrapPresignPayload(raw: unknown): Record<string, unknown> {
  if (Array.isArray(raw)) {
    return raw.length > 0 && isRecord(raw[0]) ? raw[0] : {}
  }

  if (!isRecord(raw)) {
    return {}
  }

  if (pickString(raw, UPLOAD_URL_KEYS) || pickString(raw, PUBLIC_URL_KEYS)) {
    return raw
  }

  for (const wrapperKey of WRAPPER_KEYS) {
    const nested = raw[wrapperKey]

    if (isRecord(nested)) {
      if (pickString(nested, UPLOAD_URL_KEYS) || pickString(nested, PUBLIC_URL_KEYS)) {
        return nested
      }
    }
  }

  for (const value of Object.values(raw)) {
    if (isRecord(value) && (pickString(value, UPLOAD_URL_KEYS) || pickString(value, PUBLIC_URL_KEYS))) {
      return value
    }
  }

  return raw
}

function parseExpiresAt(payload: Record<string, unknown>): string {
  const asString = pickString(payload, EXPIRES_KEYS)

  if (asString) {
    return asString
  }

  const rawValue = payload.expiresAt ?? payload.expires_at

  if (typeof rawValue === 'number' && Number.isFinite(rawValue)) {
    const ms = rawValue > 1e12 ? rawValue : rawValue * 1000
    return new Date(ms).toISOString()
  }

  return new Date(Date.now() + 60 * 60 * 1000).toISOString()
}

function readFromUrlsObject(raw: Record<string, unknown>): {
  uploadUrl?: string
  publicUrl?: string
} {
  const urls = raw.urls

  if (!isRecord(urls)) {
    return {}
  }

  return {
    uploadUrl: pickString(urls, [...UPLOAD_URL_KEYS, 'upload', 'put']),
    publicUrl: pickString(urls, [...PUBLIC_URL_KEYS, 'public', 'read', 'get']),
  }
}

export function normalizePresignResponse(raw: unknown): PresignUploadResponse {
  const root = isRecord(raw) ? raw : {}
  const payload = unwrapPresignPayload(raw)
  const fromUrls = readFromUrlsObject(root)

  const uploadUrl = pickString(payload, UPLOAD_URL_KEYS) ?? fromUrls.uploadUrl
  let publicUrl = pickString(payload, PUBLIC_URL_KEYS) ?? fromUrls.publicUrl
  const key = pickString(payload, KEY_KEYS) ?? ''
  const expiresAt = parseExpiresAt(payload)

  if (!publicUrl && key && /^https?:\/\//i.test(key)) {
    publicUrl = key
  }

  if (!uploadUrl) {
    const fields = Object.keys(payload)
    throw new Error(
      fields.length > 0
        ? `Upload setup failed: server response is missing an upload URL (got: ${fields.join(', ')}).`
        : 'Upload setup failed: empty response from presign API.',
    )
  }

  if (!publicUrl) {
    const fields = Object.keys(payload)
    throw new Error(
      fields.length > 0
        ? `Upload setup failed: server response is missing a public URL (got: ${fields.join(', ')}).`
        : 'Upload setup failed: empty response from presign API.',
    )
  }

  return {
    uploadUrl,
    publicUrl,
    key: key || publicUrl,
    expiresAt,
  }
}

export function resolveUploadUrl(uploadUrl: string): string {
  if (/^https?:\/\//i.test(uploadUrl)) {
    return uploadUrl
  }

  const path = uploadUrl.startsWith('/') ? uploadUrl : `/${uploadUrl}`
  return buildApiUrl(path)
}

export async function requestPresignedUpload(
  payload: PresignUploadRequest,
  token?: string,
): Promise<PresignUploadResponse> {
  const raw = await apiFetch<unknown>(PRESIGN_PATH, {
    method: 'POST',
    body: JSON.stringify({
      jobId: payload.jobId,
      filename: payload.filename,
      contentType: payload.contentType,
      fileSize: payload.fileSize,
    }),
    token,
  })

  return normalizePresignResponse(raw)
}

function putWithXhr(
  uploadUrl: string,
  file: File,
  headers: Record<string, string>,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const timeoutId = window.setTimeout(() => {
      xhr.abort()
      reject(new Error('Upload timed out. Try again with a smaller file or better connection.'))
    }, PUT_TIMEOUT_MS)

    xhr.upload.addEventListener('progress', (event) => {
      if (!event.lengthComputable || !onProgress) {
        return
      }

      onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)))
    })

    xhr.addEventListener('load', () => {
      window.clearTimeout(timeoutId)

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve()
        return
      }

      reject(
        new Error(
          `Storage upload failed (${xhr.status}). The upload link may be invalid or expired.`,
        ),
      )
    })

    xhr.addEventListener('error', () => {
      window.clearTimeout(timeoutId)
      reject(new CrossOriginUploadError())
    })

    xhr.addEventListener('abort', () => {
      window.clearTimeout(timeoutId)
      reject(new Error('Upload was cancelled.'))
    })

    xhr.open('PUT', uploadUrl)

    Object.entries(headers).forEach(([name, value]) => {
      xhr.setRequestHeader(name, value)
    })

    xhr.send(file)
  })
}

function postMultipartWithProgress(
  path: string,
  formData: FormData,
  token: string,
  onProgress?: (percent: number) => void,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const timeoutId = window.setTimeout(() => {
      xhr.abort()
      reject(new Error('Upload timed out. Try again with a smaller file or better connection.'))
    }, PUT_TIMEOUT_MS)

    xhr.upload.addEventListener('progress', (event) => {
      if (!event.lengthComputable || !onProgress) {
        return
      }

      onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)))
    })

    xhr.addEventListener('load', () => {
      window.clearTimeout(timeoutId)

      if (xhr.status < 200 || xhr.status >= 300) {
        let message = `Upload failed (${xhr.status}).`

        try {
          const body = JSON.parse(xhr.responseText) as { message?: string }
          if (body.message) {
            message = body.message
          }
        } catch {
          // ignore parse errors
        }

        reject(new Error(message))
        return
      }

      try {
        resolve(JSON.parse(xhr.responseText))
      } catch {
        reject(new Error('Invalid response from upload API.'))
      }
    })

    xhr.addEventListener('error', () => {
      window.clearTimeout(timeoutId)
      reject(new Error('Could not reach the server to upload this file.'))
    })

    xhr.addEventListener('abort', () => {
      window.clearTimeout(timeoutId)
      reject(new Error('Upload was cancelled.'))
    })

    xhr.open('POST', buildApiUrl(path))
    xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.send(formData)
  })
}

export async function uploadFileViaBackend(
  jobId: string,
  file: File,
  token: string,
  onProgress?: (percent: number) => void,
): Promise<PresignUploadResponse> {
  const formData = new FormData()
  formData.append('jobId', jobId)
  formData.append('file', file, file.name)

  const raw = await postMultipartWithProgress(DIRECT_UPLOAD_PATH, formData, token, onProgress)
  return normalizePresignResponse(raw)
}

export async function putFileToPresignedUrl(
  uploadUrl: string,
  file: File,
  contentType: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  const resolvedUrl = resolveUploadUrl(uploadUrl)

  try {
    await putWithXhr(resolvedUrl, file, { 'Content-Type': contentType }, onProgress)
  } catch (firstError) {
    const shouldRetryBare =
      firstError instanceof Error &&
      /Storage upload failed \((403|404)\)/.test(firstError.message) &&
      /^https?:\/\//i.test(resolvedUrl)

    if (!shouldRetryBare) {
      throw firstError
    }

    await putWithXhr(resolvedUrl, file, {}, onProgress)
  }
}

/**
 * S2-03 steps 1–2 for one file. Returns publicUrl for POST /api/jobs.
 */
export async function uploadPhotoWithPresign(
  jobId: string,
  file: File,
  token: string,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const contentType = validateUploadFile(file)
  const presign = await requestPresignedUpload(
    {
      jobId,
      filename: file.name,
      contentType,
      fileSize: file.size,
    },
    token,
  )

  try {
    await putFileToPresignedUrl(presign.uploadUrl, file, contentType, onProgress)
    return presign.publicUrl
  } catch (putError) {
    if (!isLikelyCrossOriginUploadFailure(putError)) {
      throw putError
    }

    if (!ENABLE_DIRECT_FALLBACK) {
      throw storageCorsBlockedError()
    }

    const viaBackend = await uploadFileViaBackend(jobId, file, token, onProgress)
    return viaBackend.publicUrl
  }
}

/** S2-03 for multiple files — same jobId for all photos in one intake. */
export async function uploadFilesWithPresign(
  jobId: string,
  files: File[],
  token: string,
  onProgress?: (percent: number) => void,
): Promise<string[]> {
  const publicUrls: string[] = []
  const total = files.length

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index]

    const publicUrl = await uploadPhotoWithPresign(jobId, file, token, (fileProgress) => {
      if (!onProgress) {
        return
      }

      onProgress(Math.round(((index + fileProgress / 100) / total) * 100))
    })

    publicUrls.push(publicUrl)
  }

  return publicUrls
}
