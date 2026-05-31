const AUTH_TOKEN_KEY = 'authToken'
const TOKEN_TIMEOUT_MS = 5000

type GetTokenFn = (options?: { template?: string }) => Promise<string | null>

async function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  label: string,
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`${label} timed out after ${ms}ms`)),
      ms,
    )
  })

  try {
    return await Promise.race([promise, timeout])
  } finally {
    if (timeoutId) clearTimeout(timeoutId)
  }
}

export async function resolveAuthToken(getToken: GetTokenFn): Promise<string> {
  try {
    const token = await withTimeout(
      getToken({ template: 'homewise-backend' }),
      TOKEN_TIMEOUT_MS,
      'Clerk JWT template',
    )
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token)
      return token
    }
  } catch {
    // Named JWT template may not exist yet or timed out.
  }

  const fallback = await withTimeout(getToken(), TOKEN_TIMEOUT_MS, 'Clerk session token')
  const resolved = fallback ?? ''
  localStorage.setItem(AUTH_TOKEN_KEY, resolved)
  return resolved
}

export function clearAuthToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

export function getStoredAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY) ?? ''
}
