export const STREET_ADDRESS_INVALID_MESSAGE =
  'Please type a valid street address.' as const

export const ZIP_INVALID_MESSAGE = 'Please enter a valid 5-digit US zip code.' as const

export const ADDRESS_FORMAT_EXAMPLE = '123 Maple St, Oakland, CA' as const

export const ZIP_FORMAT_EXAMPLE = '94609' as const

/** Street, city, and state in one line (e.g. 123 Maple St, Oakland, CA) */
export function isValidStreetAddress(value: string): boolean {
  const trimmed = value.trim()

  if (trimmed.length < 8) {
    return false
  }

  if (!/[a-zA-Z]/.test(trimmed)) {
    return false
  }

  if (!/^\d+/.test(trimmed)) {
    return false
  }

  if (!/,/.test(trimmed)) {
    return false
  }

  const parts = trimmed.split(',').map((part) => part.trim())
  return parts.length >= 2 && parts[0].length >= 3 && parts[1].length >= 2
}

export function isValidZipCode(value: string): boolean {
  return /^\d{5}$/.test(value.trim())
}
