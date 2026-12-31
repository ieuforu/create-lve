import { createFileRoute } from '@tanstack/react-router'
import { StressPage } from '#/features/stress/StressPage'
import { historyQuery } from '#/features/stress/history'
import { rooms, type Mode, type Room } from '#/features/stress/model'

export const Route = createFileRoute('/stress')({
  validateSearch: (search): { room: Room; mode: Mode } => ({
    room: rooms.find((room) => room === search.room) ?? 'a',
    mode: search.mode === 'base' ? 'base' : 'live',
  }),
  loaderDeps: ({ search }) => ({ room: search.room }),
  loader: async ({ context, deps }) => {
    await context.queryClient.query(historyQuery(deps.room))
  },
  component: StressPage,
})
