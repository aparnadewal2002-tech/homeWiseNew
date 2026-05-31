export type HomeType = 'house' | 'apartment' | 'townhouse' | 'condo'

export type YearBuilt =
  | 'pre-1950'
  | '1950-1980'
  | '1980-2000'
  | '2000-2020'
  | 'post-2020'
  | 'unknown'

export type HomeProfile = {
  profileId: string
  homeType: HomeType
  yearBuilt: YearBuilt
  streetAddress: string
  city: string
  zipCode: string
  outdoorFeatures: string[]
  majorSystems: string[]
  createdAt?: string
}

export type CreateProfilePayload = {
  homeType: HomeType
  yearBuilt: YearBuilt
  streetAddress: string
  city: string
  zipCode: string
  outdoorFeatures: string[]
  majorSystems: string[]
}

export type UpdateProfilePayload = Partial<CreateProfilePayload>

export type ProfileStatus = 'idle' | 'loading' | 'ready' | 'missing'
