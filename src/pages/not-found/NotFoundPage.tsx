import { Link } from 'react-router'
import Button from '@/components/ui/Button'
import { ROUTES } from '@/constants/routes'

export default function NotFoundPage() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <h1 className="figure hero-m text-ink-900">404</h1>
      <p className="body-md mt-2 text-ink-500">This page does not exist.</p>
      <Link to={ROUTES.LOGIN} className="mt-6">
        <Button variant="ghost" size="md">
          Back to login
        </Button>
      </Link>
    </section>
  )
}
