import { createFileRoute } from '@tanstack/react-router'
import { AuthPanel } from '../components/AuthPanel'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const params =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : null
  const redirect = params?.get('redirect')
  const redirectTo =
    redirect && redirect.startsWith('/') ? redirect : '/account'

  return (
    <div className="container page">
      <Seo
        title="Sign in or create account"
        description="Sign in to BizLaunch to book packages, write comments and testimonials, and share documents with the community."
        path="/login"
        robots="noindex, nofollow"
      />
      <div className="auth-page">
        <AuthPanel redirectTo={redirectTo} />
      </div>
    </div>
  )
}
