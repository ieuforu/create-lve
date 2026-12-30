import { Button } from '@base-ui/react/button'
import { useRef, type AriaAttributes } from 'react'

import { cn } from '#/lib/utils'
import { fieldBase } from './controlSizes'
import { Icon } from './icon'
import styles from './tag-input.module.css'
import { commitTags, pasteTags, tagKey, type TagValues } from './tagEditing'

export interface TagInputProps
  extends TagValues, Pick<AriaAttributes, 'aria-invalid' | 'aria-describedby'> {
  label: string
  name?: string
  id?: string
  placeholder?: string
  removeLabel?: (tag: string) => string
  className?: string
}

export function TagInput(props: TagInputProps) {
  const { label, name, id, placeholder, value, disabled, maxTags, className } = props
  const input = useRef<HTMLInputElement>(null)
  const composing = useRef(false)

  return (
    <div
      data-slot="tag-input"
      data-tag-input=""
      data-disabled={disabled ? '' : undefined}
      aria-invalid={props['aria-invalid']}
      className={cn(
        fieldBase,
        value.length ? 'px-[calc(2*var(--spacing)-1px)]' : 'px-[calc(3*var(--spacing)-1px)]',
        'flex cursor-text flex-wrap items-center gap-2 rounded-md border-input py-[calc(2*var(--spacing)-1px)] text-base/6 transition-colors not-data-disabled:not-aria-invalid:not-focus-within:hover:border-input-hover not-aria-invalid:focus-within:border-input-focus data-disabled:cursor-not-allowed forced-colors:focus-within:outline-2',
        className,
      )}
      onMouseDown={(event) => {
        if (disabled || event.button !== 0 || !(event.target instanceof Element)) return
        if (event.target.closest('input,button')) return
        const chip = event.target.closest('[data-tag]')
        event.preventDefault()
        const target = chip?.querySelector('button') ?? input.current
        target?.focus()
      }}
      onBlur={(event) => {
        if (
          input.current &&
          !composing.current &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          commitTags(props, input.current)
        }
      }}
      onKeyDown={(event) => {
        if (
          composing.current ||
          event.nativeEvent.isComposing ||
          event.keyCode === 229 ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey
        )
          return
        if (input.current && tagKey(props, input.current, event.target, event.key))
          event.preventDefault()
      }}
    >
      {value.map((tag) => (
        <span
          key={tag}
          data-tag={tag}
          className={cn(
            styles.tag,
            'inline-flex max-w-full cursor-pointer items-center rounded-md ps-2 transition-colors in-data-disabled:cursor-not-allowed motion-reduce:transition-none',
          )}
        >
          <span title={tag} dir="auto" className="truncate">
            {tag}
          </span>
          <Button
            type="button"
            tabIndex={-1}
            aria-label={props.removeLabel?.(tag) ?? 'Remove ' + tag}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              // Restore keyboard navigation without summoning a touch keyboard on removal.
              if (event.detail === 0) input.current?.focus()
              props.onValueChange(value.filter((item) => item !== tag))
            }}
            className="relative grid h-6 w-5.5 shrink-0 cursor-pointer place-items-center rounded-md opacity-70 transition-opacity enabled:hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed motion-reduce:transition-none after:absolute after:-inset-y-1 after:-end-1 after:start-0"
          >
            <Icon name="close" size={14} />
          </Button>
          {name && <input type="hidden" name={name} value={tag} disabled={disabled} />}
        </span>
      ))}
      <div className="flex min-w-0 flex-[1_1_6rem] items-center">
        <input
          ref={input}
          id={id}
          aria-label={label}
          aria-describedby={props['aria-describedby']}
          aria-invalid={props['aria-invalid']}
          disabled={disabled}
          placeholder={value.length ? undefined : placeholder}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={() => {
            composing.current = false
          }}
          onPaste={(event) => {
            if (
              !composing.current &&
              pasteTags(props, event.currentTarget, event.clipboardData.getData('text/plain'))
            )
              event.preventDefault()
          }}
          className="min-h-6 w-0 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
        {maxTags !== undefined && (
          <span
            role="status"
            className="px-1 text-xs wrap-anywhere text-muted-foreground tabular-nums"
          >
            {value.length} / {maxTags}
          </span>
        )}
      </div>
    </div>
  )
}
