export type EmailAuthMode = 'signIn' | 'signUp'

type ClerkSignUp = {
  status: string | null
  missingFields?: string[]
  unverifiedFields?: string[]
  createdSessionId: string | null
  verifications?: {
    emailAddress?: {
      status?: string
    }
  }
  attemptEmailAddressVerification: (params: { code: string }) => Promise<ClerkSignUp>
  update: (params: Record<string, unknown>) => Promise<ClerkSignUp>
}

type ClerkSignIn = {
  status: string | null
  createdSessionId: string | null
  attemptFirstFactor: (params: {
    strategy: 'email_code'
    code: string
  }) => Promise<ClerkSignIn>
}

type SetActiveFn = (params: { session: string }) => Promise<void>

function getClerkErrorMessage(error: unknown): string {
  const clerkErrors = (error as { errors?: Array<{ longMessage?: string; message?: string }> })
    ?.errors

  if (clerkErrors?.length) {
    return clerkErrors.map((entry) => entry.longMessage ?? entry.message).filter(Boolean).join(' ')
  }

  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

async function activateSession(
  setActive: SetActiveFn,
  sessionId: string | null | undefined,
): Promise<boolean> {
  if (!sessionId) {
    return false
  }

  await setActive({ session: sessionId })
  return true
}

function signUpAwaitingEmailCode(signUp: ClerkSignUp | null | undefined): boolean {
  if (!signUp?.status) {
    return false
  }

  if (signUp.verifications?.emailAddress?.status === 'unverified') {
    return true
  }

  if (signUp.unverifiedFields?.includes('email_address')) {
    return true
  }

  return signUp.status === 'missing_requirements'
}

function signInAwaitingEmailCode(signIn: ClerkSignIn | null | undefined): boolean {
  return signIn?.status === 'needs_first_factor'
}

/** Only call Clerk verify APIs that match the active sign-in / sign-up attempt. */
export function resolveVerificationModes(
  signIn: ClerkSignIn | null | undefined,
  signUp: ClerkSignUp | null | undefined,
  preferred: EmailAuthMode,
): EmailAuthMode[] {
  const modes: EmailAuthMode[] = []

  if (signUpAwaitingEmailCode(signUp)) {
    modes.push('signUp')
  }

  if (signInAwaitingEmailCode(signIn)) {
    modes.push('signIn')
  }

  if (modes.length === 0) {
    return [preferred]
  }

  if (modes.includes(preferred)) {
    return [preferred, ...modes.filter((mode) => mode !== preferred)]
  }

  return modes
}

async function finalizeSignUp(signUp: ClerkSignUp, setActive: SetActiveFn): Promise<boolean> {
  if (signUp.status === 'complete') {
    return activateSession(setActive, signUp.createdSessionId)
  }

  if (signUp.status === 'missing_requirements') {
    const missingFields = signUp.missingFields ?? []
    const updatePayload: Record<string, boolean> = {}

    if (missingFields.includes('legal_accepted')) {
      updatePayload.legalAccepted = true
    }

    const updated =
      Object.keys(updatePayload).length > 0
        ? await signUp.update(updatePayload)
        : await signUp.update({})

    if (updated.status === 'complete') {
      return activateSession(setActive, updated.createdSessionId ?? signUp.createdSessionId)
    }

    return activateSession(setActive, updated.createdSessionId ?? signUp.createdSessionId)
  }

  return false
}

export async function verifyEmailCodeSignUp(
  signUp: ClerkSignUp,
  setActive: SetActiveFn,
  code: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!signUpAwaitingEmailCode(signUp)) {
    return {
      ok: false,
      message: 'No active sign-up verification. Request a new code and try again.',
    }
  }

  try {
    const result = await signUp.attemptEmailAddressVerification({ code })

    if (result.status === 'complete') {
      const activated = await activateSession(setActive, result.createdSessionId)
      return activated ? { ok: true } : { ok: false, message: 'Could not start your session.' }
    }

    if (result.status === 'missing_requirements') {
      const activated = await finalizeSignUp(result, setActive)
      return activated
        ? { ok: true }
        : {
            ok: false,
            message:
              'Almost done — ask your team to allow email-only sign-up in Clerk (no extra required fields).',
          }
    }

    return {
      ok: false,
      message: `Sign-up step not finished (${result.status ?? 'unknown'}). Request a new code.`,
    }
  } catch (error) {
    return { ok: false, message: getEmailAuthErrorMessage(error) }
  }
}

export async function verifyEmailCodeSignIn(
  signIn: ClerkSignIn,
  setActive: SetActiveFn,
  code: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!signInAwaitingEmailCode(signIn)) {
    return {
      ok: false,
      message: 'No active sign-in verification. Request a new code and try again.',
    }
  }

  try {
    const result = await signIn.attemptFirstFactor({
      strategy: 'email_code',
      code,
    })

    if (result.status === 'complete') {
      const sessionId = result.createdSessionId ?? signIn.createdSessionId
      const activated = await activateSession(setActive, sessionId)
      return activated ? { ok: true } : { ok: false, message: 'Could not start your session.' }
    }

    return {
      ok: false,
      message: `Sign-in step not finished (${result.status ?? 'unknown'}). Request a new code.`,
    }
  } catch (error) {
    return { ok: false, message: getEmailAuthErrorMessage(error) }
  }
}

export function getEmailAuthErrorMessage(error: unknown): string {
  const message = getClerkErrorMessage(error)

  if (/not identified/i.test(message)) {
    return 'That code does not match this step. Tap “Use a different email”, send a new code, and enter the latest one.'
  }

  if (message.includes('identifier')) {
    return 'Please enter a valid email address.'
  }

  if (/verification|code/i.test(message)) {
    return 'This code is invalid or expired. Please try again.'
  }

  return message
}

export function isAccountNotFoundError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : ''
  if (/couldn't find your account/i.test(message)) {
    return true
  }

  const clerkErrors = (error as { errors?: Array<{ code?: string }> })?.errors
  return clerkErrors?.some((entry) => entry.code === 'form_identifier_not_found') ?? false
}
