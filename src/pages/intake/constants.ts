export const STAGES = {
  INIT: 'init',
  PHOTOS_REQUESTED: 'photos_requested',
  ANALYZING: 'analyzing',
  DONE: 'done',
} as const

export type ChatStage = (typeof STAGES)[keyof typeof STAGES]

/** Shot labels shown in the AI photo request card. */
export const PHOTO_SHOTS = [
  'Under the sink: the P-trap area, with the cabinet doors open.',
  'The faucet base from above (where the spout meets the counter).',
  'Inside the cabinet behind the back panel (only if you can reach safely).',
]
