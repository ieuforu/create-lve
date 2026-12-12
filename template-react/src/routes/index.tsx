import { createFileRoute, Link } from '@tanstack/react-router'

import { LandingPage } from '#/features/landing/LandingPage'

function HomeRoute() {
  return (
    <LandingPage
      renderMintLink={({ className, children }) => (
        <Link to="/mint" className={className}>
          {children}
        </Link>
      )}
    />
  )
}

export const Route = createFileRoute('/')({
  component: HomeRoute,
})
