export const STAGES = {
  INIT: 'init',
  PHOTOS_REQUESTED: 'photos_requested',
  ANALYZING: 'analyzing',
  DONE: 'done',
} as const

export type ChatStage = (typeof STAGES)[keyof typeof STAGES]
