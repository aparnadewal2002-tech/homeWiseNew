import { apiFetch, buildApiUrl } from '@/lib/apiClient'
import type { CreateJobPayload, JobStatusResponse } from '@/types/job'

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function assertJobId(jobId: string): string {
  const trimmed = jobId.trim()

  if (!trimmed || !UUID_RE.test(trimmed)) {
    throw new Error('Invalid job id.')
  }

  return trimmed
}

export function getJobStatusUrl(jobId: string) {
  return buildApiUrl(`/api/jobs/${encodeURIComponent(assertJobId(jobId))}`)
}

export async function createJob(
  payload: CreateJobPayload,
  token?: string,
): Promise<JobStatusResponse> {
  return apiFetch<JobStatusResponse>('/api/jobs', {
    method: 'POST',
    body: JSON.stringify(payload),
    token,
  })
}

export async function fetchJobStatus(
  jobId: string,
  token?: string,
): Promise<JobStatusResponse> {
  const id = assertJobId(jobId)

  return apiFetch<JobStatusResponse>(`/api/jobs/${encodeURIComponent(id)}`, {
    token,
  })
}
