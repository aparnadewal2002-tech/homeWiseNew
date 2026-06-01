export type HomeType = 'house' | 'townhouse' | 'condo' | 'apartment' | 'other'

/** Matches backend `year_built_range` enum values */
export type YearBuilt =
  | 'pre_1980'
  | '1980_to_2000'
  | '2000_to_2015'
  | 'post_2015'
  | 'unknown'

export type HomeProfile = {
  profileId: string
  homeType: HomeType
  yearBuilt: YearBuilt
  streetAddress: string
  zipCode: string
  outdoorFeatures: string[]
  majorSystems: string[]
  createdAt?: string
}

export type CreateProfilePayload = {
  homeType: HomeType
  yearBuilt: YearBuilt
  streetAddress: string
  zipCode: string
  outdoorFeatures: string[]
  majorSystems: string[]
}

export type UpdateProfilePayload = Partial<CreateProfilePayload>

export type ProfileStatus = 'idle' | 'loading' | 'ready' | 'missing' | 'error'
