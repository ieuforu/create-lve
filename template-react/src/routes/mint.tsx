import { createFileRoute, Link } from '@tanstack/react-router'

import { MintShowcase } from '#/features/mint/MintShowcase'

function MintRoute() {
  return (
    <MintShowcase
      renderHomeLink={({ className, children }) => (
        <Link to="/" className={className}>
          {children}
        </Link>
      )}
    />
  )
}

export const Route = createFileRoute('/mint')({
  component: MintRoute,
})
