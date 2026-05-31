import { apiFetch, ApiError, isProfileNotFoundError } from '@/lib/apiClient'
import type {
  CreateProfilePayload,
  HomeProfile,
  HomeType,
  UpdateProfilePayload,
  YearBuilt,
} from '@/types/profile'

const HOME_TYPES: HomeType[] = ['house', 'apartment', 'townhouse', 'condo']
const YEAR_BUILT_VALUES: YearBuilt[] = [
  'pre-1950',
  '1950-1980',
  '1980-2000',
  '2000-2020',
  'post-2020',
  'unknown',
]

export function normalizeProfile(raw: Partial<HomeProfile> | null | undefined): HomeProfile | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const profileId = typeof raw.profileId === 'string' ? raw.profileId : ''
  if (!profileId) {
    return null
  }

  const homeType = HOME_TYPES.includes(raw.homeType as HomeType)
    ? (raw.homeType as HomeType)
    : 'house'

  const yearBuilt = YEAR_BUILT_VALUES.includes(raw.yearBuilt as YearBuilt)
    ? (raw.yearBuilt as YearBuilt)
    : 'unknown'

  return {
    profileId,
    homeType,
    yearBuilt,
    streetAddress: typeof raw.streetAddress === 'string' ? raw.streetAddress : '',
    city: typeof raw.city === 'string' ? raw.city : '',
    zipCode: typeof raw.zipCode === 'string' ? raw.zipCode : '',
    outdoorFeatures: Array.isArray(raw.outdoorFeatures) ? raw.outdoorFeatures : [],
    majorSystems: Array.isArray(raw.majorSystems) ? raw.majorSystems : [],
    createdAt: raw.createdAt,
  }
}

export async function getProfile(token?: string): Promise<HomeProfile> {
  const raw = await apiFetch<Partial<HomeProfile>>('/api/profile', { token })
  const profile = normalizeProfile(raw)

  if (!profile) {
    throw new ApiError('Invalid profile response from server.', 500, 'INVALID_PROFILE')
  }

  return profile
}

export async function getProfileOrNull(token?: string): Promise<HomeProfile | null> {
  try {
    const raw = await apiFetch<Partial<HomeProfile>>('/api/profile', { token })
    return normalizeProfile(raw)
  } catch (error) {
    if (isProfileNotFoundError(error)) {
      return null
    }

    if (error instanceof ApiError && error.status === 401) {
      return null
    }

    throw error
  }
}

export async function createProfile(
  payload: CreateProfilePayload,
  token?: string,
): Promise<HomeProfile> {
  const raw = await apiFetch<Partial<HomeProfile>>('/api/profile', {
    method: 'POST',
    body: JSON.stringify(payload),
    token,
  })

  const profile = normalizeProfile(raw)
  if (!profile) {
    throw new Error('Invalid profile response after creating your home.')
  }

  return profile
}

export async function updateProfile(
  payload: UpdateProfilePayload,
  token?: string,
): Promise<HomeProfile> {
  const raw = await apiFetch<Partial<HomeProfile>>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
    token,
  })

  const profile = normalizeProfile(raw)
  if (!profile) {
    throw new Error('Invalid profile response after updating your home.')
  }

  return profile
}

export function profileToHomeLabel(profile: HomeProfile) {
  const street = profile.streetAddress?.trim() ?? ''
  const city = profile.city?.trim() ?? ''
  const homeTypeLabel =
    profile.homeType.charAt(0).toUpperCase() + profile.homeType.slice(1)

  return {
    name: street || `${homeTypeLabel} home`,
    city: city && profile.zipCode ? `${city}, ${profile.zipCode}` : profile.zipCode || city,
  }
}
