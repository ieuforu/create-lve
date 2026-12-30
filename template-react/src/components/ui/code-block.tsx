import { useEffect, useRef, useState, type RefObject } from 'react'

import { cn } from '#/lib/utils'
import { IconButton } from './button'
import { Icon } from './icon'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'
import { typography } from './typography'

export interface CodeBlockProps {
  children: string
  language?: string
  title?: string
  wrap?: boolean
  copyable?: boolean
  className?: string
}

const ink = {
  keyword: 'text-brand-text',
  string: 'text-success',
  number: 'text-warning',
  comment: 'text-muted-foreground',
  name: 'text-destructive',
  operator: 'text-muted-foreground',
  plain: 'text-foreground',
}

type Syntax = typeof import('./codeHighlight')

function highlight(syntax: Syntax | undefined, code: string, language?: string) {
  if (!syntax || !language) return code
  let tokens
  try {
    tokens = syntax.highlight(code, language)
  } catch {
    return code
  }
  let offset = 0
  return tokens.map(({ text, kind }) => {
    offset += text.length
    return (
      <span key={offset} data-token={kind} className={ink[kind]}>
        {text}
      </span>
    )
  })
}

function useSyntax(target: RefObject<HTMLElement | null>, enabled: boolean) {
  const [syntax, setSyntax] = useState<Syntax>()
  useEffect(() => {
    const node = target.current
    if (!enabled || syntax || !node) return
    const doc = node.ownerDocument
    const controller = new AbortController()
    const { signal } = controller
    void import('./codeHighlight').then(
      (module) => {
        // Replacing selected text with token spans would break manual copy.
        const apply = () => {
          if (signal.aborted) return
          const selection = doc.getSelection()
          if (selection && !selection.isCollapsed && selection.getRangeAt(0).intersectsNode(node)) {
            doc.addEventListener('selectionchange', apply, { signal, once: true })
          } else {
            setSyntax(module)
          }
        }
        apply()
      },
      () => {
        /* Keep the raw source if the chunk is unavailable. */
      },
    )
    return () => controller.abort()
  }, [enabled, syntax, target])
  return syntax
}

function CopyCode({ code, target }: { code: string; target: RefObject<HTMLElement | null> }) {
  const [feedback, setFeedback] = useState<{ source: string; message: string }>()
  const status = feedback?.source === code ? feedback.message : ''
  const pending = useRef<{ source: string } | undefined>(undefined)
  const timer = useRef<number | undefined>(undefined)
  useEffect(
    () => () => {
      pending.current = undefined
      window.clearTimeout(timer.current)
    },
    [],
  )

  async function copy() {
    if (status === 'Copied' || pending.current?.source === code) return
    const request = { source: code }
    pending.current = request
    let message = 'Copied'
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      message = 'Selected'
    }
    if (pending.current !== request) return
    pending.current = undefined
    // A delayed result must never affect a newer snippet.
    const node = target.current
    if (!node || node.textContent !== code) return
    if (message === 'Selected') {
      const selection = node.ownerDocument.getSelection()
      selection?.selectAllChildren(node)
      if (!selection) message = 'Select code'
    }
    window.clearTimeout(timer.current)
    setFeedback({ source: code, message })
    timer.current = window.setTimeout(() => setFeedback(undefined), 1300)
  }

  return (
    <>
      <span role="status" className="max-w-1/2 shrink-0 truncate">
        {status}
      </span>
      <Tooltip disabled={!!status || !code}>
        <TooltipTrigger
          render={<IconButton size="sm" aria-label="Copy code" onClick={copy} disabled={!code} />}
        >
          <Icon name={status === 'Copied' ? 'check' : 'copy'} />
        </TooltipTrigger>
        <TooltipContent>Copy to clipboard</TooltipContent>
      </Tooltip>
    </>
  )
}

export function CodeBlock({
  children,
  language,
  title,
  wrap = false,
  copyable = true,
  className,
}: CodeBlockProps) {
  const target = useRef<HTMLElement>(null)
  const syntax = useSyntax(target, !!language)
  const [scrollable, setScrollable] = useState(false)
  useEffect(() => {
    const node = target.current!
    const pre = node.parentElement!
    const measure = () => setScrollable(pre.scrollWidth > pre.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(pre)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const label = title || language || 'Code'
  const header = copyable || title || language
  return (
    <div
      data-slot="code-block"
      className={cn(
        'min-w-0 max-w-full rounded-xl bg-muted text-foreground inset-ring inset-ring-border',
        className,
      )}
    >
      {header && (
        <div
          className={cn(
            typography.caption,
            'flex min-h-10 items-center gap-2 ps-4 pe-2 pt-1 text-muted-foreground',
          )}
        >
          <span title={label} className="min-w-0 grow truncate">
            {label}
          </span>
          {copyable && <CopyCode code={children} target={target} />}
        </div>
      )}
      <pre
        role="region"
        aria-label={label}
        tabIndex={scrollable ? 0 : undefined}
        dir="ltr"
        className={cn(
          typography.code,
          'm-0 overflow-x-auto rounded-xl px-4 pb-4 text-start tracking-normal focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
          header ? 'pt-1' : 'pt-4',
          wrap ? 'whitespace-pre-wrap wrap-anywhere' : 'whitespace-pre',
        )}
      >
        <code ref={target} className={cn('block', !wrap && 'w-max')}>
          {highlight(syntax, children, language)}
        </code>
      </pre>
    </div>
  )
}
