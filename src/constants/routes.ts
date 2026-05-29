export const ROUTES = {
  LOGIN: '/login',
  ONBOARDING: '/onboarding',
  OVERVIEW: '/overview',
  CONVERSATIONS: '/conversations',
  INTAKE: '/intake',
  SCHEDULE: '/schedule',
} as const

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]

export const APP_NAV_ROUTES = [
  ROUTES.OVERVIEW,
  ROUTES.CONVERSATIONS,
  ROUTES.SCHEDULE,
  ROUTES.INTAKE,
] as const
