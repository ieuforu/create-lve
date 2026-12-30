import { cn } from '#/lib/utils'

export interface SpinnerProps {
  /** Omit when adjacent text already describes the pending state. */
  label?: string
  size?: number
  className?: string
}

export function Spinner({ label, size = 18, className }: SpinnerProps) {
  const diameter = Number.isFinite(size) && size > 0 ? size : 18
  return (
    <span
      data-slot="spinner"
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('inline-flex shrink-0 align-middle', className)}
    >
      <svg
        aria-hidden="true"
        width={diameter}
        height={diameter}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={diameter < 16 ? 2.25 : 2}
        className="motion-safe:animate-spin motion-safe:[animation-duration:800ms]"
      >
        <circle cx="12" cy="12" r="9" opacity="0.18" />
        <path d="M12 3a9 9 0 0 1 7.8 13.5" strokeLinecap="round" />
      </svg>
    </span>
  )
}
