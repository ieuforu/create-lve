import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'
import { inputVariants, useAutoSelect, type InputVariantProps } from './input'
import styles from './input.module.css'

export interface TextareaProps extends ComponentProps<'textarea'>, InputVariantProps {
  /** Select existing text on mount or when this option becomes enabled. */
  autoSelect?: boolean
  /** Fit the content between rows and maxRows, then allow vertical scrolling. */
  autoResize?: boolean
  maxRows?: number
}

export function Textarea({
  ref,
  autoSelect,
  autoResize,
  maxRows = 10,
  rows = 3,
  size,
  gutterSize,
  variant,
  font,
  className,
  style,
  ...props
}: TextareaProps) {
  const fieldRef = useAutoSelect(ref, autoSelect)
  const minimum = Number.isFinite(rows) ? Math.max(1, Math.floor(rows)) : 3
  const maximum = Math.max(minimum, Number.isFinite(maxRows) ? Math.floor(maxRows) : 10)
  return (
    <textarea
      {...props}
      ref={fieldRef}
      data-slot="textarea"
      rows={minimum}
      className={cn(
        inputVariants({ size, variant, font, gutterSize }),
        'block wrap-anywhere',
        styles.textarea,
        autoResize ? 'field-sizing-content resize-none overflow-y-auto' : 'resize-y',
        className,
      )}
      style={
        autoResize
          ? {
              minHeight: `calc(${minimum}lh + var(--row-inset))`,
              maxHeight: `calc(${maximum}lh + var(--row-inset))`,
              ...style,
            }
          : style
      }
    />
  )
}
