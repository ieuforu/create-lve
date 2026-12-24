import { queryOptions } from '@tanstack/react-query'
import { apiGetRequired } from '#/lib/http'

function textQuery(name: string) {
  return queryOptions({
    queryKey: ['contracts', name],
    queryFn: ({ signal }) => apiGetRequired<string>(name, { signal }),
  })
}

export const titleQuery = textQuery('title')
export const panelQuery = textQuery('panel')
