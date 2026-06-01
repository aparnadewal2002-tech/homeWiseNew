import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '@clerk/clerk-react'
import Icon from '@/components/common/Icon'
import Button from '@/components/ui/Button'
import Eyebrow from '@/components/ui/Eyebrow'
import { validationFailClassName } from '@/constants/colors'
import { ROUTES } from '@/constants/routes'
import { useAppContext } from '@/contexts/AppContext'
import { resolveAuthToken } from '@/lib/authToken'
import {
  ADDRESS_FORMAT_EXAMPLE,
  isValidStreetAddress,
  isValidZipCode,
  STREET_ADDRESS_INVALID_MESSAGE,
  ZIP_FORMAT_EXAMPLE,
  ZIP_INVALID_MESSAGE,
} from '@/lib/onboardingValidation'
import { createProfile } from '@/lib/profileApi'
import type { HomeType, YearBuilt } from '@/types/profile'
import ChipGroup from './components/ChipGroup'

const HOME_TYPE_OPTIONS: { label: string; value: HomeType }[] = [
  { label: 'House', value: 'house' },
  { label: 'Townhouse', value: 'townhouse' },
  { label: 'Condo', value: 'condo' },
  { label: 'Apartment', value: 'apartment' },
  { label: 'Other', value: 'other' },
]

const YEAR_BUILT_OPTIONS: { label: string; value: YearBuilt }[] = [
  { label: 'Before 1980', value: 'pre_1980' },
  { label: '1980–2000', value: '1980_to_2000' },
  { label: '2000–2015', value: '2000_to_2015' },
  { label: 'After 2015', value: 'post_2015' },
  { label: 'Not sure', value: 'unknown' },
]

const OUTDOOR_OPTIONS = [
  { label: 'Yard', value: 'yard', icon: '🌿' },
  { label: 'Irrigation', value: 'irrigation', icon: '💧' },
  { label: 'Pool', value: 'pool', icon: '🏊' },
  { label: 'Mature trees', value: 'mature_trees', icon: '🌳' },
  { label: 'None', value: 'none' },
]

const SYSTEM_OPTIONS = [
  { label: 'Central HVAC', value: 'central_hvac', icon: '〰️' },
  { label: 'Gas furnace', value: 'gas_furnace', icon: '🔥' },
  { label: 'Electric heating', value: 'electric_heating', icon: '⚡' },
  { label: 'Water heater', value: 'water_heater', icon: '💧' },
  { label: 'Fireplace', value: 'fireplace', icon: '🔥' },
  { label: 'Septic', value: 'septic', icon: '🔧' },
]

const inputClassName =
  'hairline h-11 rounded-[var(--radius-chip)] bg-card-white px-3.5 body-md text-ink-900 outline-none transition-colors placeholder:text-ink-300 focus:border-ink-400'

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { getToken } = useAuth()
  const { profile, setProfile } = useAppContext()
  const [homeType, setHomeType] = useState<HomeType | null>(null)
  const [yearBuilt, setYearBuilt] = useState<YearBuilt | null>(null)
  const [streetAddress, setStreetAddress] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [outdoorFeatures, setOutdoorFeatures] = useState<string[]>([])
  const [majorSystems, setMajorSystems] = useState<string[]>([])
  const [addressTouched, setAddressTouched] = useState(false)
  const [zipTouched, setZipTouched] = useState(false)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (profile) {
    return <Navigate to={ROUTES.OVERVIEW} replace />
  }

  const streetValid = isValidStreetAddress(streetAddress)
  const zipValid = isValidZipCode(zipCode)

  const showFieldErrors = addressTouched || zipTouched || submitAttempted
  const streetFieldInvalid = showFieldErrors && !streetValid
  const zipFieldInvalid = showFieldErrors && !zipValid

  const isFormComplete = useMemo(
    () =>
      homeType !== null &&
      yearBuilt !== null &&
      streetValid &&
      zipValid &&
      outdoorFeatures.length > 0 &&
      majorSystems.length > 0,
    [homeType, yearBuilt, streetValid, zipValid, outdoorFeatures.length, majorSystems.length],
  )

  const handleOutdoorSelect = (value: string | string[]) => {
    if (!Array.isArray(value)) {
      return
    }

    if (value.includes('none')) {
      setOutdoorFeatures(['none'])
      return
    }

    setOutdoorFeatures(value)
  }

  const handleContinue = async () => {
    setSubmitAttempted(true)
    setAddressTouched(true)
    setZipTouched(true)

    if (!isFormComplete || !homeType || !yearBuilt) {
      return
    }

    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const token = await resolveAuthToken(getToken)
      const createdProfile = await createProfile(
        {
          homeType,
          yearBuilt,
          streetAddress: streetAddress.trim(),
          zipCode: zipCode.trim(),
          outdoorFeatures,
          majorSystems,
        },
        token,
      )

      setProfile(createdProfile)
      navigate(ROUTES.OVERVIEW)
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Something went wrong while saving your profile.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[600px] px-6 pt-6 pb-14">
        <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-sage-300/60 bg-trust-tint px-3 py-1.5">
          <Icon name="sparkles" size={12} color="var(--color-trust)" stroke={2} />
          <span className="text-[10.5px] font-semibold tracking-[0.14em] text-trust uppercase">
            Quick setup · About a minute
          </span>
        </div>

        <h1 className="hero-m mb-1.5 text-[2rem] leading-[1.12] font-semibold tracking-[-0.03em] text-ink-900">
          Five questions, then we plan.
        </h1>
        <p className="body-md mb-7 text-[15px] text-ink-500">
          Your answers build the watchlist on your home page.
        </p>

        <ChipGroup
          number={1}
          label="Home type"
          options={HOME_TYPE_OPTIONS}
          selected={homeType}
          onSelect={(value) => setHomeType(value as HomeType)}
        />

        <ChipGroup
          number={2}
          label="Year built"
          options={YEAR_BUILT_OPTIONS}
          selected={yearBuilt}
          onSelect={(value) => setYearBuilt(value as YearBuilt)}
        />

        <section className="mb-7 border-b border-ink-100 pb-7">
          <Eyebrow className="mb-2">03 · Where you live</Eyebrow>
          <p className="mb-2 text-[12px] font-normal text-ink-500">
            For matching local contractors
          </p>
          <div className="flex gap-2">
            <input
              name="streetAddress"
              value={streetAddress}
              onChange={(event) => setStreetAddress(event.target.value)}
              onBlur={() => setAddressTouched(true)}
              autoComplete="street-address"
              placeholder={ADDRESS_FORMAT_EXAMPLE}
              aria-label="Street address, city, and state"
              className={cnInput(`${inputClassName} min-w-0 flex-1`, streetFieldInvalid)}
              aria-invalid={streetFieldInvalid}
            />
            <input
              name="zipCode"
              value={zipCode}
              onChange={(event) =>
                setZipCode(event.target.value.replace(/\D/g, '').slice(0, 5))
              }
              onBlur={() => setZipTouched(true)}
              inputMode="numeric"
              maxLength={5}
              placeholder={ZIP_FORMAT_EXAMPLE}
              aria-label="ZIP code"
              className={cnInput(`${inputClassName} w-[100px] shrink-0`, zipFieldInvalid)}
              aria-invalid={zipFieldInvalid}
            />
          </div>
          <p className="mt-1.5 text-[12px] font-normal text-ink-500">
            Street + city + state, then ZIP.
          </p>
          <p className="mt-0.5 text-[12px] font-normal text-ink-400">
            Example: {ADDRESS_FORMAT_EXAMPLE} · ZIP {ZIP_FORMAT_EXAMPLE}
          </p>
          {streetFieldInvalid ? (
            <p className={`mt-1 text-[12px] ${validationFailClassName}`}>
              {STREET_ADDRESS_INVALID_MESSAGE}
            </p>
          ) : null}
          {zipFieldInvalid ? (
            <p className={`mt-1 text-[12px] ${validationFailClassName}`}>{ZIP_INVALID_MESSAGE}</p>
          ) : null}
        </section>

        <ChipGroup
          number={4}
          label="Outdoor features"
          note="Multi-select"
          options={OUTDOOR_OPTIONS}
          selected={outdoorFeatures}
          onSelect={handleOutdoorSelect}
          multi
        />

        <ChipGroup
          number={5}
          label="Major systems"
          note="Multi-select"
          options={SYSTEM_OPTIONS}
          selected={majorSystems}
          onSelect={(value) => setMajorSystems(value as string[])}
          multi
        />

        {errorMessage ? (
          <p className={`body-md mb-3 text-[13px] ${validationFailClassName}`}>{errorMessage}</p>
        ) : null}

        <div>
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="h-[52px] w-full gap-2 rounded-[14px] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:opacity-40"
            onClick={handleContinue}
            disabled={!isFormComplete || isSubmitting}
          >
            {isSubmitting ? 'Saving your home…' : 'Continue to your home'}
            <Icon name="arrowRight" size={15} color="var(--color-canvas-soft)" stroke={1.8} />
          </Button>
        </div>
      </div>
    </div>
  )
}

function cnInput(base: string, hasError: boolean) {
  return hasError ? `${base} border-ember-400` : base
}
