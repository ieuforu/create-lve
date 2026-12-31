import { createFileRoute } from '@tanstack/react-router'
import { ScrollPage } from '#/features/scroll/ScrollPage'

export const Route = createFileRoute('/scroll')({
  validateSearch: (search) => ({ id: search.id === 'b' ? 'b' : 'a' }),
  component: ScrollPage,
})
