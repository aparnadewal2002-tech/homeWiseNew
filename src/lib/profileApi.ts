import { apiFetch, ApiError, isProfileNotFoundError } from '@/lib/apiClient'
import type {
  CreateProfilePayload,
  HomeProfile,
  HomeType,
  UpdateProfilePayload,
  YearBuilt,
} from '@/types/profile'

const HOME_TYPES: HomeType[] = ['house', 'townhouse', 'condo', 'apartment', 'other']
const YEAR_BUILT_VALUES: YearBuilt[] = [
  'pre_1980',
  '1980_to_2000',
  '2000_to_2015',
  'post_2015',
  'unknown',
]

type ApiProfileRow = Partial<HomeProfile> & {
  yearBuiltRange?: YearBuilt | null
}

function mapYearBuiltFromApi(raw: ApiProfileRow): YearBuilt {
  if (raw.yearBuilt && YEAR_BUILT_VALUES.includes(raw.yearBuilt)) {
    return raw.yearBuilt
  }

  if (raw.yearBuiltRange && YEAR_BUILT_VALUES.includes(raw.yearBuiltRange)) {
    return raw.yearBuiltRange
  }

  return 'unknown'
}

function toApiProfileBody(payload: CreateProfilePayload | UpdateProfilePayload) {
  const body: Record<string, unknown> = {}

  if (payload.homeType !== undefined) {
    body.homeType = payload.homeType
  }

  if (payload.yearBuilt !== undefined) {
    body.yearBuiltRange = payload.yearBuilt
  }

  if (payload.zipCode !== undefined) {
    body.zipCode = payload.zipCode
  }

  if (payload.outdoorFeatures !== undefined) {
    body.outdoorFeatures = payload.outdoorFeatures
  }

  if (payload.majorSystems !== undefined) {
    body.majorSystems = payload.majorSystems
  }

  return body
}

export function normalizeProfile(raw: ApiProfileRow | null | undefined): HomeProfile | null {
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

  return {
    profileId,
    homeType,
    yearBuilt: mapYearBuiltFromApi(raw),
    streetAddress: typeof raw.streetAddress === 'string' ? raw.streetAddress : '',
    zipCode: typeof raw.zipCode === 'string' ? raw.zipCode : '',
    outdoorFeatures: Array.isArray(raw.outdoorFeatures) ? raw.outdoorFeatures : [],
    majorSystems: Array.isArray(raw.majorSystems) ? raw.majorSystems : [],
    createdAt: raw.createdAt,
  }
}

export async function getProfile(token?: string): Promise<HomeProfile> {
  const raw = await apiFetch<ApiProfileRow>('/api/profile', { token })
  const profile = normalizeProfile(raw)

  if (!profile) {
    throw new ApiError('Invalid profile response from server.', 500, 'INVALID_PROFILE')
  }

  return profile
}

export async function getProfileOrNull(token?: string): Promise<HomeProfile | null> {
  try {
    const raw = await apiFetch<ApiProfileRow>('/api/profile', { token })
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
  const raw = await apiFetch<ApiProfileRow>('/api/profile', {
    method: 'POST',
    body: JSON.stringify(toApiProfileBody(payload)),
    token,
  })

  const profile = normalizeProfile(raw)
  if (!profile) {
    throw new Error('Invalid profile response after creating your home.')
  }

  return {
    ...profile,
    streetAddress: payload.streetAddress.trim(),
  }
}

export async function updateProfile(
  payload: UpdateProfilePayload,
  token?: string,
): Promise<HomeProfile> {
  const raw = await apiFetch<ApiProfileRow>('/api/profile', {
    method: 'PATCH',
    body: JSON.stringify(toApiProfileBody(payload)),
    token,
  })

  const profile = normalizeProfile(raw)
  if (!profile) {
    throw new Error('Invalid profile response after updating your home.')
  }

  if (payload.streetAddress !== undefined) {
    return { ...profile, streetAddress: payload.streetAddress.trim() }
  }

  return profile
}

export function profileToHomeLabel(profile: HomeProfile) {
  const street = profile.streetAddress?.trim() ?? ''
  const homeTypeLabel =
    profile.homeType.charAt(0).toUpperCase() + profile.homeType.slice(1)

  return {
    name: street || `${homeTypeLabel} home`,
    city: profile.zipCode?.trim() ?? '',
  }
}
