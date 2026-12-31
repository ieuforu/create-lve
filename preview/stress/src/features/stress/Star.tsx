import { queryOptions, useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '#/components/ui/button'
import { queryClient } from '#/lib/queryClient'
import type { Room } from './model'

declare global {
  interface Window {
    __starPlan?: { delay: number; fail: boolean }[]
  }
}

type Write = { id: number; value: boolean }
type Snapshot = { latest: number; confirmed: Write; pending: Write[]; error: string }
const initial: Snapshot = { latest: 0, confirmed: { id: 0, value: false }, pending: [], error: '' }

function starQuery(room: Room) {
  return queryOptions<Snapshot>({
    queryKey: ['star', room],
    initialData: initial,
    enabled: false,
    gcTime: Infinity,
  })
}

// Earlier writes still count as pending, but cannot supersede a later success.
function visible({ confirmed, pending }: Snapshot) {
  const last = pending.at(-1)
  return last && last.id > confirmed.id ? last : confirmed
}

function toggle(room: Room) {
  const { queryKey } = starQuery(room)
  const current = queryClient.getQueryData(queryKey) ?? initial
  const previous = visible(current)
  const write = { id: current.latest + 1, value: !previous.value }
  queryClient.setQueryData(queryKey, {
    ...current,
    latest: write.id,
    pending: [...current.pending, write],
    error: '',
  })
  return { room, write }
}

async function save({ write }: ReturnType<typeof toggle>) {
  const plan = window.__starPlan?.shift()
  await new Promise((resolve) => setTimeout(resolve, plan?.delay ?? 250))
  if (plan?.fail) throw new Error(write.value ? '收藏失败' : '取消收藏失败')
  return write
}

export function Star({ room }: { room: Room }) {
  const { data } = useQuery(starQuery(room))
  const { mutate } = useMutation({
    mutationFn: save,
    onSettled(saved, error, request) {
      queryClient.setQueryData(starQuery(request.room).queryKey, (state = initial) => ({
        latest: state.latest,
        confirmed: saved && saved.id > state.confirmed.id ? saved : state.confirmed,
        pending: state.pending.filter((write) => write.id !== request.write.id),
        error: request.write.id === state.latest ? (error?.message ?? '') : state.error,
      }))
    },
  })
  const starred = visible(data).value
  const count = data.pending.length
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <Button
        variant="outline"
        size="sm"
        data-testid="star"
        aria-pressed={starred}
        onClick={() => mutate(toggle(room))}
      >
        <span aria-hidden="true">{starred ? '★' : '☆'}</span>
        收藏
      </Button>
      <span data-testid="star-pending" data-count={count} className="text-muted-foreground">
        {count > 0 && `保存中 (${count})`}
      </span>
      {data.error && (
        <span role="alert" data-testid="star-error" className="text-destructive">
          {data.error}
        </span>
      )}
    </div>
  )
}
