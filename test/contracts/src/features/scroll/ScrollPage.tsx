import { Link, useSearch } from '@tanstack/react-router'
import { typography } from '#/components/ui/typography'

export function ScrollPage() {
  const { id } = useSearch({ from: '/scroll' })
  const next = id === 'a' ? 'b' : 'a'

  return (
    <main className="min-h-[3000px] p-4">
      <h1 className={typography.heading}>Page {id.toUpperCase()}</h1>
      <Link to="/scroll" search={{ id: next }} className="fixed top-4 right-4 underline">
        Open {next.toUpperCase()}
      </Link>
    </main>
  )
}
