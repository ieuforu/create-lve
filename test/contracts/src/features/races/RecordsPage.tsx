import { useIsFetching, useSuspenseQuery } from '@tanstack/react-query'
import { Link, useSearch } from '@tanstack/react-router'
import { QueryBoundary } from '#/components/QueryBoundary'
import { recordQuery } from './queries'

function RecordTitle({ id }: { id: string }) {
  const { data } = useSuspenseQuery(recordQuery(id))
  return <h1>{data}</h1>
}

export function RecordsPage() {
  const { id } = useSearch({ from: '/races' })
  const pending = useIsFetching({ queryKey: ['records'] })
  return (
    <main>
      <Link to="/races" search={{ id: 'b' }} preload={false}>
        Open B
      </Link>
      <output aria-label="Pending records">{pending}</output>
      <QueryBoundary resetKey={id} pending={<p>Loading record</p>} fallback={() => <p>Failed</p>}>
        <RecordTitle id={id} />
      </QueryBoundary>
    </main>
  )
}
