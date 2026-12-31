import { useRef } from 'react'

import { Button, IconButton } from '#/components/ui/button'
import { Icon } from '#/components/ui/icon'
import { Textarea } from '#/components/ui/textarea'
import { createStore } from '#/lib/store'
import { useStore } from '#/lib/useStore'
import { titles, type Mode, type Room } from './model'
import { cancel, resume, start, tasks } from './tasks'

const drafts = { a: createStore(''), b: createStore(''), c: createStore('') }

export function Composer({ room, mode }: { room: Room; mode: Mode }) {
  const draft = drafts[room]
  const text = useStore(draft, (value) => value)
  const status = useStore(tasks[room], (task) => task.status)
  const input = useRef<HTMLTextAreaElement>(null)
  const composing = useRef(false)
  const question = `关于「${titles[room]}」，下一步该怎么做？`

  function send() {
    const prompt = draft.getState().trim()
    if (!prompt && tasks[room].getState().status === 'running') return
    start(room, prompt || question, mode)
    draft.setState('')
  }

  return (
    <div className="stress-composer">
      <div className="rounded-md bg-card">
        <Textarea
          ref={input}
          data-testid="draft"
          aria-label="消息草稿"
          placeholder={question}
          rows={2}
          maxRows={5}
          autoResize
          value={text}
          onChange={(event) => draft.setState(event.currentTarget.value)}
          onFocus={() => {
            composing.current = false
          }}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={() => {
            composing.current = false
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey) return
            const { isComposing, keyCode } = event.nativeEvent
            if (composing.current || isComposing || keyCode === 229) return
            event.preventDefault()
            if (!event.repeat) send()
          }}
        />
      </div>
      <div className="mt-2 flex items-center justify-end gap-2">
        <span className="me-auto text-xs text-muted-foreground">
          <kbd>Enter</kbd> 发送
          <span className="ms-3 hidden phone:inline">
            <kbd>Shift + Enter</kbd> 换行
          </span>
        </span>
        {status === 'running' && (
          <Button
            data-testid="cancel"
            variant="outline"
            onClick={() => {
              input.current?.focus()
              cancel(room)
            }}
          >
            停止生成
          </Button>
        )}
        {(status === 'interrupted' || status === 'failed') && (
          <Button
            data-testid="resume"
            variant="secondary"
            onClick={() => {
              input.current?.focus()
              resume(room)
            }}
          >
            <Icon name="rotateCcw" />
            {status === 'failed' ? '重试' : '继续生成'}
          </Button>
        )}
        <IconButton
          data-testid="start"
          disabled={status === 'running' && !text.trim()}
          aria-label="发送"
          variant="default"
          size="lg"
          onClick={send}
        >
          <Icon name="arrowRight" className="-rotate-90" size={20} weight="bold" />
        </IconButton>
      </div>
    </div>
  )
}
