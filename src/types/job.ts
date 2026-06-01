export type JobDiagnosis = {
  issue?: string
  severity?: string
  scopeOfWork?: string
  estimatedCost?: {
    min?: number
    max?: number
  }
  confidence?: number
}

export type JobStatusResponse = {
  jobId?: string
  userId?: string
  description?: string
  photoUrls?: string[]
  status?: string
  diagnosis?: JobDiagnosis
  createdAt?: string
  message?: string
}

export type CreateJobPayload = {
  description: string
  photoUrls: string[]
}
