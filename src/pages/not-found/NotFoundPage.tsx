import { Link } from 'react-router'
import { ROUTES } from '@/constants/routes'

export default function NotFoundPage() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <h1 className="text-6xl font-medium text-ink-900">404</h1>
      <p className="mt-2 text-ink-500">This page does not exist.</p>
      <Link
        to={ROUTES.LOGIN}
        className="mt-6 text-trust hover:underline"
      >
        Back to login
      </Link>
    </section>
  )
}
