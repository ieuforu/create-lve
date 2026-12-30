import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'

import { cn } from '#/lib/utils'
import { IconButton, type IconButtonProps } from './button'
import { Icon } from './icon'
import { Tooltip, TooltipContent, TooltipTrigger, type TooltipContentProps } from './tooltip'

interface CopyProps extends Pick<TooltipContentProps, 'align' | 'side' | 'sideOffset'> {
  copyValue: string
  openDelay?: number
  alignOffset?: number
  disabled?: boolean
  className?: string
}

export interface CopyTooltipProps extends CopyProps {
  /** Non-interactive content. The trigger is a keyboard-accessible button. */
  children: ReactNode
  'aria-label'?: string
}

export interface CopyButtonProps extends CopyProps {
  'aria-label': string
  size?: IconButtonProps['size']
  /** Show inline feedback and select this text if clipboard access is unavailable. */
  selectionTarget?: RefObject<HTMLElement | null>
}

function CopyIcon({ copied }: { copied: boolean }) {
  const layer =
    'col-start-1 row-start-1 motion-safe:transition-[scale,opacity] motion-safe:duration-(--duration-indicator) motion-safe:ease-(--ease-emphasized)'
  return (
    <span aria-hidden="true" className="grid">
      <span className={cn(layer, copied && 'scale-60 opacity-0')}>
        <Icon name="copy" />
      </span>
      <span className={cn(layer, !copied && 'scale-60 opacity-0')}>
        <Icon name="check" />
      </span>
    </span>
  )
}

type Feedback = 'Copying…' | 'Copied' | 'Selected' | 'Copy failed'

function CopyAction({
  copyValue,
  openDelay = 150,
  disabled,
  className,
  side,
  sideOffset = 5,
  align,
  alignOffset,
  children,
  size,
  selectionTarget,
  'aria-label': label,
}: Partial<CopyTooltipProps & CopyButtonProps> & CopyProps) {
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState<Feedback>()
  const active = useRef<symbol | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const unavailable = disabled || !copyValue
  const inline = !!selectionTarget

  // Invalidate in-flight writes without remounting the trigger or moving focus.
  useLayoutEffect(
    () => () => {
      window.clearTimeout(timer.current)
      active.current = null
      setFeedback(undefined)
      setOpen(false)
    },
    [copyValue, unavailable],
  )

  async function copy() {
    if (unavailable || active.current) return
    window.clearTimeout(timer.current)
    const request = Symbol()
    active.current = request
    setOpen(!inline)
    setFeedback('Copying…')
    let result: Feedback = 'Copied'
    try {
      await navigator.clipboard.writeText(copyValue)
    } catch {
      result = 'Copy failed'
    }
    if (active.current !== request) return
    if (result === 'Copy failed') {
      active.current = null
      const node = selectionTarget?.current
      if (node && node.textContent === copyValue) {
        const selection = node.ownerDocument.getSelection()
        selection?.selectAllChildren(node)
        if (selection && !selection.isCollapsed) result = 'Selected'
      }
    }
    setFeedback(result)
    timer.current = window.setTimeout(
      () => {
        active.current = null
        setOpen(false)
        setFeedback(undefined)
      },
      inline ? 1300 : 1000,
    )
  }

  return (
    <>
      <span role="status" className={inline ? 'max-w-1/2 shrink-0 truncate' : 'sr-only'}>
        {feedback}
      </span>
      <Tooltip open={open} onOpenChange={setOpen} disabled={unavailable || (inline && !!feedback)}>
        <TooltipTrigger
          type="button"
          delay={openDelay}
          closeOnClick={false}
          onClick={copy}
          aria-busy={feedback === 'Copying…' || undefined}
          render={
            children == null ? (
              <IconButton
                size={size}
                className={className}
                aria-label={label ?? 'Copy'}
                disabled={unavailable}
              />
            ) : (
              <button
                type="button"
                disabled={unavailable}
                aria-label={label}
                className={cn(
                  'cursor-pointer rounded-sm text-start wrap-anywhere underline decoration-muted-foreground decoration-dotted underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-(--opacity-disabled)',
                  className,
                )}
              />
            )
          }
        >
          {children ?? <CopyIcon copied={feedback === 'Copied'} />}
        </TooltipTrigger>
        <TooltipContent
          side={side}
          sideOffset={sideOffset}
          align={align}
          positionerProps={{ alignOffset }}
        >
          {inline ? (
            'Copy to clipboard'
          ) : (
            <span className="flex items-center gap-1">
              <Icon
                size={14}
                name={
                  feedback === 'Copied' ? 'check' : feedback === 'Copy failed' ? 'warning' : 'copy'
                }
              />
              {feedback ?? 'Copy'}
            </span>
          )}
        </TooltipContent>
      </Tooltip>
    </>
  )
}

export function CopyTooltip(props: CopyTooltipProps) {
  return <CopyAction {...props} />
}

export function CopyButton(props: CopyButtonProps) {
  return <CopyAction {...props} />
}
