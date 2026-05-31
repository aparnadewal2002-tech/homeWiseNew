import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '@clerk/clerk-react'
import Icon from '@/components/common/Icon'
import Button from '@/components/ui/Button'
import Eyebrow from '@/components/ui/Eyebrow'
import { ROUTES } from '@/constants/routes'
import { useAppContext } from '@/contexts/AppContext'
import { resolveAuthToken } from '@/lib/authToken'
import { createProfile } from '@/lib/profileApi'
import type { HomeType, YearBuilt } from '@/types/profile'
import ChipGroup from './components/ChipGroup'

const HOME_TYPE_OPTIONS: { label: string; value: HomeType }[] = [
  { label: 'House', value: 'house' },
  { label: 'Townhouse', value: 'townhouse' },
  { label: 'Condo', value: 'condo' },
  { label: 'Apartment', value: 'apartment' },
]

const YEAR_BUILT_OPTIONS: { label: string; value: YearBuilt }[] = [
  { label: 'Pre-1950', value: 'pre-1950' },
  { label: '1950-1980', value: '1950-1980' },
  { label: '1980-2000', value: '1980-2000' },
  { label: '2000-2020', value: '2000-2020' },
  { label: 'After 2020', value: 'post-2020' },
  { label: 'Not sure', value: 'unknown' },
]

const OUTDOOR_OPTIONS = [
  { label: 'Yard', value: 'yard', icon: '🌿' },
  { label: 'Deck', value: 'deck', icon: '🪵' },
  { label: 'Pool', value: 'pool', icon: '🏊' },
  { label: 'Mature trees', value: 'mature_trees', icon: '🌳' },
]

const SYSTEM_OPTIONS = [
  { label: 'Central HVAC', value: 'central_hvac', icon: '❄️' },
  { label: 'Gas furnace', value: 'gas_furnace', icon: '🔥' },
  { label: 'Electric heating', value: 'electric_heating', icon: '⚡' },
  { label: 'Water heater', value: 'water_heater', icon: '💧' },
  { label: 'Fireplace', value: 'fireplace', icon: '🔥' },
  { label: 'Septic', value: 'septic', icon: '🔧' },
]

const inputClassName =
  'hairline h-11 rounded-[var(--radius-chip)] card-white px-3 body-md text-ink-900 outline-none focus:border-ink-400'

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { getToken } = useAuth()
  const { profile, setProfile } = useAppContext()
  const [homeType, setHomeType] = useState<HomeType>('house')
  const [yearBuilt, setYearBuilt] = useState<YearBuilt>('unknown')
  const [streetAddress, setStreetAddress] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [outdoorFeatures, setOutdoorFeatures] = useState<string[]>([])
  const [majorSystems, setMajorSystems] = useState<string[]>([])
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (profile) {
    return <Navigate to={ROUTES.OVERVIEW} replace />
  }

  const handleContinue = async () => {
    const trimmedStreet = streetAddress.trim()
    const trimmedZip = zipCode.trim()

    if (!trimmedStreet) {
      setErrorMessage('Please enter your street address.')
      return
    }

    if (!/^\d{5}$/.test(trimmedZip)) {
      setErrorMessage('Please enter a valid 5-digit US zip code.')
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
          streetAddress: trimmedStreet,
          zipCode: trimmedZip,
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
      <div className="mx-auto max-w-[680px] px-5 pt-3.5">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mb-9 h-[34px] gap-1.5 rounded-[var(--radius-chip)] px-3 text-[13px]"
          onClick={() => navigate(ROUTES.LOGIN)}
        >
          <Icon name="arrowLeft" size={13} color="var(--color-ink-700)" stroke={2} />
          Back
        </Button>

        <Eyebrow className="mb-3">Quick setup · About a minute</Eyebrow>
        <h1 className="hero-m mb-2">Five questions, then we plan.</h1>
        <p className="body-md mb-8 text-ink-500">
          Each is skippable. Your answers build the watchlist on your home page.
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

        <section className="mb-7">
          <Eyebrow className="mb-2.5">03 · Where you live</Eyebrow>
          <p className="mb-2.5 text-xs text-ink-400">For matching local contractors</p>
          <div className="flex gap-2.5">
            <input
              name="streetAddress"
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
              placeholder="123 Maple St, Oakland, CA"
              className={`${inputClassName} flex-1`}
            />
            <input
              name="zipCode"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
              inputMode="numeric"
              maxLength={5}
              placeholder="94609"
              className={`${inputClassName} w-[110px]`}
            />
          </div>
          <p className="mt-1.5 text-xs text-ink-400">Full address on the left, ZIP on the right.</p>
        </section>

        <ChipGroup
          number={4}
          label="Outdoor features"
          note="Multi-select, optional"
          options={OUTDOOR_OPTIONS}
          selected={outdoorFeatures}
          onSelect={(value) => setOutdoorFeatures(value as string[])}
          multi
        />

        <ChipGroup
          number={5}
          label="Major systems"
          note="Multi-select, optional"
          options={SYSTEM_OPTIONS}
          selected={majorSystems}
          onSelect={(value) => setMajorSystems(value as string[])}
          multi
        />

        {errorMessage ? (
          <p className="body-md mb-4 text-ember-500">{errorMessage}</p>
        ) : null}

        <div className="pb-14">
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="h-[52px] w-full gap-2 rounded-[14px]"
            onClick={handleContinue}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving your home…' : 'Continue to your home'}
            <Icon name="arrowRight" size={15} color="var(--color-canvas-soft)" stroke={1.8} />
          </Button>
        </div>
      </div>
    </div>
  )
}