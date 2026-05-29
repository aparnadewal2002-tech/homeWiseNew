import { useState } from 'react'

type JobDiagnosis = {
  issue?: string
  severity?: string
  scopeOfWork?: string
  estimatedCost?: {
    min?: number
    max?: number
  }
  confidence?: number
}

type JobStatusResponse = {
  jobId?: string
  userId?: string
  description?: string
  photoUrls?: string[]
  status?: string
  diagnosis?: JobDiagnosis
  createdAt?: string
  message?: string
}

const RAW_BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3001'
const BASE_URL = RAW_BASE_URL.replace(/\/+$/, '')
const API = `${BASE_URL}/api/jobs`
const getStatusUrl = (jobId: string) =>
  `${BASE_URL}/api/jobs/?lastJobId=${encodeURIComponent(jobId)}`
const AUTH_TOKEN_KEY = 'authToken'

const parseJsonResponse = async <T>(response: Response): Promise<T | null> => {
  const text = await response.text()

  if (!text) {
    return null
  }

  try {
    return JSON.parse(text) as T
  } catch {
    throw new Error(
      `Invalid JSON response (${response.status} ${response.statusText}).`,
    )
  }
}

export function useJobIntake() {
  const [loading, setLoading] = useState(false)
  const [job, setJob] = useState<JobStatusResponse | null>(null)

  const createJob = async (
    description: string,
    photoUrls: string[],
    token?: string,
  ) => {
    const authToken = token ?? localStorage.getItem(AUTH_TOKEN_KEY) ?? ''

    if (!authToken) {
      throw new Error('Missing auth token. Please sign in again.')
    }

    try {
      setLoading(true)
      setJob(null)

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      }

      const createRes = await fetch(API, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          description,
          photoUrls,
        }),
      })

      const created = await parseJsonResponse<JobStatusResponse>(createRes)

      if (!createRes.ok) {
        throw new Error(created?.message ?? `Failed to create job (${createRes.status}).`)
      }

      if (!created) {
        throw new Error('Missing response body from create job request.')
      }

      const jobId = created.jobId

      if (!jobId) {
        throw new Error('Job ID missing from create response.')
      }

      let completed = false
      let attempts = 0
      let result: JobStatusResponse | null = null

      while (!completed && attempts < 12) {
        attempts += 1

        await new Promise((resolve) => setTimeout(resolve, 3000))

        const statusRes = await fetch(getStatusUrl(jobId), {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        })

        result = await parseJsonResponse<JobStatusResponse>(statusRes)

        if (!statusRes.ok) {
          throw new Error(result?.message ?? `Failed to fetch job status (${statusRes.status}).`)
        }

        if (!result) {
          throw new Error('Missing response body from job status request.')
        }

        setJob(result)

        if (result?.status === 'scope_pending_approval') {
          completed = true
        }
      }

      if (!completed || !result) {
        throw new Error('Job is still processing. Please try again shortly.')
      }

      return result
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    job,
    createJob,
  }
}