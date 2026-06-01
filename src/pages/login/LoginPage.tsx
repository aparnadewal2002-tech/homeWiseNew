import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth, useSignIn, useSignUp } from '@clerk/clerk-react'
import Icon from '@/components/common/Icon'
import Button from '@/components/ui/Button'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'
import {
  getEmailAuthErrorMessage,
  isAccountNotFoundError,
  resolveVerificationModes,
  verifyEmailCodeSignIn,
  verifyEmailCodeSignUp,
  type EmailAuthMode,
} from '@/lib/clerkEmailAuth'

type AuthStep = 'social' | 'email' | 'verify'

const inputClassName =
  'hairline h-12 w-full rounded-[var(--radius-btn)] card-white px-4 body-md text-ink-900 outline-none transition-colors placeholder:text-ink-400 focus:border-ink-400'

export default function LoginPage() {
  const navigate = useNavigate()
  const { isLoaded: isAuthLoaded, isSignedIn } = useAuth()
  const { isLoaded: isSignInLoaded, signIn, setActive } = useSignIn()
  const { isLoaded: isSignUpLoaded, signUp } = useSignUp()

  const [step, setStep] = useState<AuthStep>('social')
  const [emailAuthMode, setEmailAuthMode] = useState<EmailAuthMode>('signIn')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isAuthLoaded) {
    return null
  }

  if (isSignedIn) {
    return <Navigate to={ROUTES.OVERVIEW} replace />
  }

  const isAuthReady = isSignInLoaded && isSignUpLoaded

  const startEmailCodeSignIn = async (trimmedEmail: string) => {
    if (!signIn) {
      throw new Error('Sign in is not ready yet.')
    }

    await signIn.create({
      identifier: trimmedEmail,
    })

    const emailCodeFactor = signIn.supportedFirstFactors?.find(
      (factor) => factor.strategy === 'email_code' && 'emailAddressId' in factor,
    )

    if (!emailCodeFactor || !('emailAddressId' in emailCodeFactor)) {
      throw new Error('Unable to prepare email verification.')
    }

    await signIn.prepareFirstFactor({
      strategy: 'email_code',
      emailAddressId: emailCodeFactor.emailAddressId,
    })

    setEmailAuthMode('signIn')
  }

  const startEmailCodeSignUp = async (trimmedEmail: string) => {
    if (!signUp) {
      throw new Error('Sign up is not ready yet.')
    }

    await signUp.create({
      emailAddress: trimmedEmail,
    })

    await signUp.prepareEmailAddressVerification({
      strategy: 'email_code',
    })

    setEmailAuthMode('signUp')
  }

  const handleGoogle = async () => {
    if (!isSignInLoaded || !signIn) return

    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: ROUTES.OVERVIEW,
      })
    } catch (error: unknown) {
      if (error instanceof Error && error.message === "You're already signed in.") {
        navigate(ROUTES.OVERVIEW)
      } else {
        setErrorMessage(getEmailAuthErrorMessage(error))
      }
    }
  }

  const handleApple = async () => {
    if (!isSignInLoaded || !signIn) return

    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_apple',
        redirectUrl: '/sso-callback',
        redirectUrlComplete: ROUTES.OVERVIEW,
      })
    } catch (error: unknown) {
      if (error instanceof Error && error.message === "You're already signed in.") {
        navigate(ROUTES.OVERVIEW)
      } else {
        setErrorMessage(getEmailAuthErrorMessage(error))
      }
    }
  }

  const openEmailStep = () => {
    setStep('email')
    setEmailAuthMode('signIn')
    setErrorMessage('')
    setStatusMessage('')
    setCode('')
  }

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!isAuthReady || !signIn || !signUp) {
      return
    }

    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.')
      return
    }

    setErrorMessage('')
    setStatusMessage('')
    setIsSubmitting(true)

    try {
      try {
        await startEmailCodeSignIn(trimmedEmail)
      } catch (error) {
        if (!isAccountNotFoundError(error)) {
          throw error
        }

        await startEmailCodeSignUp(trimmedEmail)
      }

      setStep('verify')
      setCode('')
      setStatusMessage(`We sent a verification code to ${trimmedEmail}.`)
    } catch (error) {
      setErrorMessage(getEmailAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerifySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!isAuthReady || !signIn || !signUp) {
      return
    }

    const verificationCode = code.trim()

    if (!verificationCode) {
      setErrorMessage('Please enter the verification code.')
      return
    }

    setErrorMessage('')
    setStatusMessage('')
    setIsSubmitting(true)

    try {
      const signUpResource = signUp as Parameters<typeof verifyEmailCodeSignUp>[0]
      const signInResource = signIn as Parameters<typeof verifyEmailCodeSignIn>[0]
      const modes = resolveVerificationModes(signInResource, signUpResource, emailAuthMode)

      let lastError = 'Verification failed. Request a new code and try again.'

      for (const mode of modes) {
        const result =
          mode === 'signUp'
            ? await verifyEmailCodeSignUp(signUpResource, setActive, verificationCode)
            : await verifyEmailCodeSignIn(signInResource, setActive, verificationCode)

        if (result.ok) {
          navigate(ROUTES.OVERVIEW)
          return
        }

        lastError = result.message
      }

      setErrorMessage(lastError)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBackToSocial = () => {
    setStep('social')
    setCode('')
    setErrorMessage('')
    setStatusMessage('')
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-sage-600">
            <Icon name="home" size={13} color="var(--color-canvas-soft)" stroke={2} />
          </div>
          <span className="title-md tracking-[-0.02em]">Homewise</span>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-6 pb-10">
        <div className="animate-slide-up w-full max-w-[360px]">
          <Eyebrow className="mb-4">Get started</Eyebrow>
          <h1 className="hero-m mb-2">Start with your home.</h1>
          <p className="hero-m mb-7 text-ink-500">Take it from there.</p>
          <p className="body-md mb-7 text-ink-500">
            Two minutes. Then your home&apos;s watchlist, ready when you are.
          </p>

          <div className="flex flex-col gap-3">
            {step === 'social' ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className="h-12 w-full gap-2"
                  onClick={handleGoogle}
                  disabled={!isAuthReady}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" className="shrink-0">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Continue with Google
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  className="h-12 w-full gap-2"
                  onClick={handleApple}
                  disabled={!isAuthReady}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--color-canvas-soft)">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                  </svg>
                  Continue with Apple
                </Button>

                <div className="my-0.5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-ink-100" />
                  <span className="body-md text-xs font-medium tracking-[0.06em] text-ink-400">OR</span>
                  <div className="h-px flex-1 bg-ink-100" />
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  className="h-12 w-full gap-2"
                  onClick={openEmailStep}
                >
                  <Icon name="mail" size={15} color="var(--color-ink-700)" stroke={1.8} />
                  Continue with email
                </Button>
              </>
            ) : null}

            {step === 'email' ? (
              <form onSubmit={handleEmailSubmit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-2 title-md text-ink-900">
                  Email address
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={!isAuthReady || isSubmitting}
                    className={inputClassName}
                  />
                </label>

                <div className="flex flex-col gap-2">
                  <Button
                    type="submit"
                    variant="sage"
                    size="lg"
                    className="h-12 w-full gap-2"
                    disabled={!isAuthReady || isSubmitting}
                  >
                    <Icon name="mail" size={15} color="var(--color-canvas-soft)" stroke={1.8} />
                    {isSubmitting ? 'Sending…' : 'Continue with email'}
                  </Button>

                  <button
                    type="button"
                    onClick={handleBackToSocial}
                    disabled={isSubmitting}
                    className="body-md font-medium text-ink-600 underline underline-offset-2 disabled:opacity-50"
                  >
                    Back to other sign in options
                  </button>
                </div>
              </form>
            ) : null}

            {step === 'verify' ? (
              <form onSubmit={handleVerifySubmit} className="flex flex-col gap-3">
                <div className="hairline rounded-[var(--radius-btn)] card-white px-4 py-3">
                  <p className="body-md text-ink-900">We sent a verification code to</p>
                  <p className="title-md mt-1 text-ink-900">{email}</p>
                </div>

                <label className="flex flex-col gap-2 title-md text-ink-900">
                  Verification code
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter 6-digit code"
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                    disabled={!isAuthReady || isSubmitting}
                    className={inputClassName}
                  />
                </label>

                <div className="flex flex-col gap-2">
                  <Button
                    type="submit"
                    variant="sage"
                    size="lg"
                    className="h-12 w-full"
                    disabled={!isAuthReady || isSubmitting}
                  >
                    {isSubmitting ? 'Verifying…' : 'Verify and continue'}
                  </Button>

                  <button
                    type="button"
                    onClick={openEmailStep}
                    disabled={isSubmitting}
                    className="body-md font-medium text-ink-600 underline underline-offset-2 disabled:opacity-50"
                  >
                    Use a different email
                  </button>
                </div>
              </form>
            ) : null}

            {statusMessage ? (
              <p className="body-md text-ink-600">{statusMessage}</p>
            ) : null}

            {errorMessage ? (
              <p className="body-md text-ember-500">{errorMessage}</p>
            ) : null}
          </div>

          <div className="mt-5 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-1.5 text-ink-500">
              <Icon name="shield" size={12} color="var(--color-ink-400)" stroke={2} />
              <span className="body-md text-xs">No contractor sees your home until you ask</span>
            </div>
            <p className="body-md text-center text-[11.5px] text-ink-400">
              By continuing you agree to Homewise&apos;s terms and privacy policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
