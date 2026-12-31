import { useLayoutEffect } from 'react'

import { Media } from './Media'
import { commit } from './metrics'
import { useStore } from '#/lib/useStore'
import type { Message, Mode, Room } from './model'
import { tasks, type Task } from './tasks'
import { RichText } from './RichText'

type HistoryProps = { messages: Message[]; room: Room; mode: Mode; expanded: boolean }

export function History({ messages, room, mode, expanded }: HistoryProps) {
  if (mode === 'base') return <Transcript messages={messages} room={room} expanded={expanded} />
  return (
    <>
      {messages.map((message) => (
        <MessageRow
          key={message.id}
          message={message}
          showMedia={expanded && message.id === room + '-500'}
        />
      ))}
      <LiveReply room={room} />
    </>
  )
}

// Compare a single array of past and in-progress messages with a separate live tail.
function Transcript({ messages, room, expanded }: Omit<HistoryProps, 'mode'>) {
  const reply = useStore(tasks[room], (state) => state)
  return [...messages, reply].map((item) =>
    'seq' in item ? (
      <Reply key="reply" task={item} />
    ) : (
      <MessageRow key={item.id} message={item} showMedia={expanded && item.id === room + '-500'} />
    ),
  )
}
function LiveReply({ room }: { room: Room }) {
  const task = useStore(tasks[room], (state) => state)
  return <Reply task={task} />
}
function Reply({ task }: { task: Task }) {
  useLayoutEffect(() => {
    commit('output')
  })
  return (
    <>
      {task.prompt && (
        <p className="ml-auto my-3 w-fit max-w-[85%] rounded-2xl bg-muted px-4 py-2 whitespace-pre-wrap wrap-anywhere">
          {task.prompt}
        </p>
      )}
      <div
        data-testid="output"
        data-status={task.status}
        data-seq={task.seq}
        className="text-(length:--text-body)/6 whitespace-pre-wrap wrap-anywhere"
      >
        {task.text}
      </div>
    </>
  )
}

function MessageRow({ message, showMedia }: { message: Message; showMedia: boolean }) {
  useLayoutEffect(() => {
    commit('row')
  })

  const { id, author, text } = message
  const user = author === 'user'
  return (
    <article data-mid={id} className={`stress-message ${author}`} aria-label={user ? '你' : '助手'}>
      <div className="flex items-start gap-3 py-3 text-(length:--text-body)/6">
        {!user && (
          <span
            aria-hidden="true"
            className="mt-1.5 ml-1 size-3 shrink-0 rotate-45 rounded-xs bg-teal-800 dark:bg-teal-300"
          />
        )}
        <div
          className={user ? 'ml-auto max-w-[85%] rounded-2xl bg-muted px-4 py-2' : 'min-w-0 flex-1'}
        >
          <RichText text={text} />
          {showMedia && <Media />}
        </div>
      </div>
    </article>
  )
}
