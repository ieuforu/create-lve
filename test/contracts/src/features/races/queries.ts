import { queryOptions } from '@tanstack/react-query'
import { apiGetRequired } from '#/lib/http'

export function recordQuery(id: string) {
  return queryOptions({
    queryKey: ['records', id],
    queryFn: ({ signal }) => apiGetRequired<string>(`records/${id}`, { signal }),
  })
}
