import { cn } from '#/lib/utils'
import styles from './loading-dots.module.css'

export interface LoadingDotsProps {
  /** Omit when the surrounding message already describes the wait. */
  label?: string
  className?: string
}

export function LoadingDots({ label, className }: LoadingDotsProps) {
  // Align the one-line box to the line top. Middle alignment adds 2px of descent.
  return (
    <span
      data-slot="loading-dots"
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('inline-flex h-lh shrink-0 items-center gap-1 align-top', className)}
    >
      <span className={styles.dot} />
      <span className={styles.dot} />
      <span className={styles.dot} />
    </span>
  )
}
