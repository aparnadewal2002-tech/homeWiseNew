const LOCAL_BACKEND_PATTERN =
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\/?$/i

export function isLocalBackendUrl(url: string) {
  return LOCAL_BACKEND_PATTERN.test(url.replace(/\/+$/, ''))
}

export function getApiBaseUrl() {
  const configured = import.meta.env.VITE_BASE_URL?.replace(/\/+$/, '')

  if (typeof window !== 'undefined') {
    const { hostname, protocol } = window.location
    const isLocalApp =
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]'

    // Local app: use same-origin /api so Vite dev/preview proxy can forward.
    if (isLocalApp && protocol.startsWith('http')) {
      if (!configured || isLocalBackendUrl(configured)) {
        return ''
      }
    }
  } else if (import.meta.env.DEV) {
    if (!configured || isLocalBackendUrl(configured)) {
      return ''
    }
  }

  return configured || 'http://127.0.0.1:3001'
}

export function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${getApiBaseUrl()}${normalizedPath}`
}

type ApiErrorBody = {
  error?: string
  message?: string
}

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const parseJsonResponse = async <T>(response: Response): Promise<T | null> => {
  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error(
      `Invalid JSON response (${response.status} ${response.statusText}).`,
    )
  }
}

const FETCH_TIMEOUT_MS = 10000

type ApiFetchOptions = RequestInit & {
  token?: string
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { token, headers, signal, ...init } = options
  const authToken = token ?? localStorage.getItem('authToken') ?? ''
  const url = buildApiUrl(path)
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  let response: Response

  try {
    response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...headers,
      },
    })
  } catch (error) {
    const reason =
      error instanceof Error && error.name === 'AbortError'
        ? 'Request timed out'
        : error instanceof Error
          ? error.message
          : 'Network error'

    throw new Error(
      getApiBaseUrl() === ''
        ? `Could not reach the backend via ${url}. ${reason}. Start the backend on port 3001, then restart \`npm run dev\`.`
        : `Could not reach the backend at ${url}. ${reason}.`,
    )
  } finally {
    clearTimeout(timeoutId)
  }

  const data = await parseJsonResponse<T & ApiErrorBody>(response)

  if (!response.ok) {
    throw new ApiError(
      data?.message ?? `Request failed (${response.status}).`,
      response.status,
      data?.error,
    )
  }

  if (data === null) {
    throw new Error(`Missing response body (${response.status}).`)
  }

  return data
}

export function isProfileNotFoundError(error: unknown) {
  return (
    error instanceof ApiError &&
    (error.status === 404 || error.code === 'PROFILE_NOT_FOUND')
  )
}
