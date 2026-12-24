import { createFileRoute } from '@tanstack/react-router'
import { ContractsPage } from '#/features/contracts/ContractsPage'
import { titleQuery } from '#/features/contracts/queries'

export const Route = createFileRoute('/contracts')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(titleQuery)
  },
  component: ContractsPage,
})
