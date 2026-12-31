import { Button } from '@base-ui/react/button'
import { useId, useRef, type AriaAttributes, type CSSProperties } from 'react'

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
  /** Mark invalid tags without discarding them or changing the submitted values. */
  validator?: (tag: string) => boolean
  invalidLabel?: (tag: string) => string
  /** Minimum visible rows. The editor keeps growing as tags wrap. */
  rows?: number
  /** One-row heights from 32px to 48px. Defaults to 40px. */
  size?: 'md' | 'lg' | 'xl' | '2xl' | '3xl'
  removeLabel?: (tag: string) => string
  className?: string
}

export function TagInput(props: TagInputProps) {
  const { label, name, id, placeholder, value, disabled, maxTags, className } = props
  const input = useRef<HTMLInputElement>(null)
  const composing = useRef(false)
  const errorId = useId()
  const { validator, rows = 1 } = props
  const errors = validator ? new Set(value.filter((tag) => !validator(tag))) : undefined
  const invalid = errors?.size ? true : props['aria-invalid']
  const minimum = Number.isFinite(rows) ? Math.max(1, Math.floor(rows)) : 1

  return (
    <div
      data-slot="tag-input"
      data-tag-input=""
      data-size={props.size ?? 'xl'}
      style={{ '--tag-rows': minimum } as CSSProperties}
      data-disabled={disabled ? '' : undefined}
      aria-invalid={invalid}
      className={cn(
        fieldBase,
        styles.editor,
        'flex cursor-text flex-wrap content-start items-center rounded-md border-input transition-colors not-data-disabled:not-aria-invalid:not-focus-within:hover:border-input-hover not-aria-invalid:focus-within:border-input-focus data-disabled:cursor-not-allowed forced-colors:focus-within:outline-2',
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
        if (input.current && tagKey(props, input.current, event.target, event.key)) {
          event.preventDefault()
          if (event.key === 'Escape') event.stopPropagation()
        }
      }}
    >
      {value.map((tag, index) => {
        const description = errors?.has(tag) ? errorId + '-' + index : undefined
        return (
          <span
            key={tag}
            data-tag={tag}
            data-invalid={description ? '' : undefined}
            className={cn(
              styles.tag,
              'inline-flex max-w-full cursor-pointer items-center rounded-md ps-2 transition-colors in-data-disabled:cursor-not-allowed motion-reduce:transition-none',
            )}
          >
            {description && (
              <>
                <Icon name="warning" size={14} className="me-1 shrink-0" />
                <span id={description} className="sr-only">
                  {props.invalidLabel?.(tag) ?? 'Invalid tag'}
                </span>
              </>
            )}
            <span title={tag} dir="auto" className="truncate">
              {tag}
            </span>
            <Button
              type="button"
              tabIndex={-1}
              aria-describedby={description}
              aria-label={props.removeLabel?.(tag) ?? 'Remove ' + tag}
              disabled={disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                // Restore keyboard navigation without summoning a touch keyboard on removal.
                if (event.detail === 0) input.current?.focus()
                props.onValueChange(value.filter((item) => item !== tag))
              }}
              className="relative grid h-(--tag-height) w-5.5 shrink-0 cursor-pointer place-items-center rounded-md opacity-70 transition-opacity enabled:hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed motion-reduce:transition-none after:absolute after:-inset-y-1 after:-end-1 after:start-0"
            >
              <Icon name="close" size={14} />
            </Button>
            {name && <input type="hidden" name={name} value={tag} disabled={disabled} />}
          </span>
        )
      })}
      <div className="flex min-w-0 flex-[1_1_6rem] items-center">
        <input
          ref={input}
          id={id}
          aria-label={label}
          aria-describedby={props['aria-describedby']}
          aria-invalid={invalid}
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
          className="min-h-(--tag-height) w-0 min-w-0 flex-1 bg-transparent outline-none pointer-coarse:text-base/5 placeholder:text-muted-foreground disabled:cursor-not-allowed"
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
