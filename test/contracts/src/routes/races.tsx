import { noop } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { RecordsPage } from '#/features/races/RecordsPage'
import { recordQuery } from '#/features/races/queries'

export const Route = createFileRoute('/races')({
  validateSearch: (search) => ({ id: search.id === 'b' ? 'b' : 'a' }),
  loaderDeps: ({ search }) => ({ id: search.id }),
  loader: ({ context, deps }) => {
    void context.queryClient.query(recordQuery(deps.id)).catch(noop)
  },
  component: RecordsPage,
})
