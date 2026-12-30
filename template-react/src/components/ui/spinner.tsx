import { cn } from '#/lib/utils'

export interface SpinnerProps {
  /** Omit when adjacent text already describes the pending state. */
  label?: string
  size?: number
  strokeWidth?: number
  className?: string
}

export function Spinner({ label, size = 18, strokeWidth = 2, className }: SpinnerProps) {
  const diameter = Number.isFinite(size) && size > 0 ? size : 18
  const center = diameter / 2
  const stroke = Math.min(center, Number.isFinite(strokeWidth) ? Math.max(1, strokeWidth) : 2)
  return (
    <span
      data-slot="spinner"
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn(
        'relative inline-flex shrink-0 align-middle motion-safe:animate-spin motion-safe:[animation-duration:var(--indicator-rotate-duration,800ms)]',
        className,
      )}
    >
      {/* WebKit needs the mask on the SVG viewport. Keep the round tip outside the mask. */}
      <svg
        aria-hidden="true"
        data-no-autosize=""
        width={diameter}
        height={diameter}
        viewBox={`0 0 ${diameter} ${diameter}`}
        className="[mask-image:conic-gradient(transparent,black)]"
      >
        <circle
          cx={center}
          cy={center}
          r={center - stroke / 2}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
        />
      </svg>
      <span
        className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full bg-current"
        style={{ width: stroke, height: stroke }}
      />
    </span>
  )
}
