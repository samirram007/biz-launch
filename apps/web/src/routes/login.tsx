import { createFileRoute } from '@tanstack/react-router'
import { AuthPanel } from '../components/AuthPanel'
import { Seo } from '../lib/seo'

interface LoginSearch {
  redirect?: string
}

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const redirect = search.redirect
    const safe =
      typeof redirect === 'string' &&
      redirect.startsWith('/') &&
      !redirect.startsWith('//')
    return { redirect: safe ? redirect : undefined }
  },
  component: LoginPage,
})

function LoginPage() {
  const search = Route.useSearch()
  const redirectTo = search.redirect ?? '/account'

  return (
    <div className="container page">
      <Seo
        title="Sign in or create account"
        description="Sign in to BizLaunch to book packages, write comments and testimonials, and share documents with the community."
        path="/login"
        robots="noindex, nofollow"
      />
      <div className="auth-page">
        <AuthPanel redirectTo={redirectTo} headingAs="h1" />
      </div>
    </div>
  )
}
