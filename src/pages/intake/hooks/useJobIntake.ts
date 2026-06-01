import { useCallback, useState } from 'react'
import { resolveAuthToken } from '@/lib/authToken'
import { createJob, fetchJobStatus } from '@/lib/jobsApi'
import type { JobStatusResponse } from '@/types/job'

type GetTokenFn = (options?: { template?: string }) => Promise<string | null>

const POLL_INTERVAL_MS = 3000
const MAX_POLL_ATTEMPTS = 12

export function useJobIntake(getToken?: GetTokenFn) {
  const [loading, setLoading] = useState(false)
  const [job, setJob] = useState<JobStatusResponse | null>(null)

  const createJobWithPolling = useCallback(
    async (description: string, photoUrls: string[], token?: string) => {
      const authToken = token ?? (getToken ? await resolveAuthToken(getToken) : '')

      if (!authToken) {
        throw new Error('Missing auth token. Please sign in again.')
      }

      setLoading(true)
      setJob(null)

      try {
        const created = await createJob(
          {
            description,
            photoUrls,
          },
          authToken,
        )

        const resolvedJobId = created.jobId?.trim()

        if (!resolvedJobId) {
          throw new Error('Job ID missing from create response.')
        }

        let completed = false
        let attempts = 0
        let result: JobStatusResponse | null = created

        while (!completed && attempts < MAX_POLL_ATTEMPTS) {
          attempts += 1
          await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))

          result = await fetchJobStatus(resolvedJobId, authToken)
          setJob(result)

          if (result.status === 'scope_pending_approval') {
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
    },
    [getToken],
  )

  const resetJob = useCallback(() => {
    setJob(null)
    setLoading(false)
  }, [])

  return {
    loading,
    job,
    createJob: createJobWithPolling,
    resetJob,
  }
}
