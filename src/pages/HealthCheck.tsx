import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@/store/store'
import { getHealth } from '@/store/healthSlice'

export default function HealthCheck() {
  const dispatch = useDispatch<AppDispatch>()
  const { data, loading } = useSelector((state: RootState) => state.health)

  useEffect(() => {
    dispatch(getHealth())
  }, [dispatch])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      {loading ? (
        <p className="body-md text-ink-500">Loading...</p>
      ) : (
        <div className="flex flex-col gap-2">
          <h1 className="hero-m text-ink-900">{data?.status}</h1>
          <h2 className="section-l text-ink-700">{data?.service}</h2>
          <p className="body-md text-ink-500">{data?.timestamp}</p>
        </div>
      )}
    </div>
  )
}
