import { noop } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { ContractsPage } from '#/features/contracts/ContractsPage'
import { panelQuery, titleQuery } from '#/features/contracts/queries'

export const Route = createFileRoute('/contracts')({
  loader: async ({ context: { queryClient } }) => {
    void queryClient.query(panelQuery).catch(noop)
    await queryClient.query({ ...titleQuery, staleTime: 'static' })
  },
  component: ContractsPage,
})
