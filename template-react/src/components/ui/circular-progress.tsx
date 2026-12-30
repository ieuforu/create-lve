import { Progress as ProgressPrimitive } from '@base-ui/react/progress'

import { cn } from '#/lib/utils'
import type { ProgressProps } from './progress'
import { Spinner } from './spinner'

export interface CircularProgressProps extends Omit<ProgressProps, 'value'> {
  /** Omit or pass null when the amount of work remaining is unknown. */
  value?: number | null
  size?: number
  strokeWidth?: number
}

export function CircularProgress({
  label,
  value,
  max = 100,
  size = 28,
  strokeWidth = 2,
  className,
  ...props
}: CircularProgressProps) {
  const diameter = Number.isFinite(size) && size > 0 ? size : 28
  const stroke = Number.isFinite(strokeWidth) ? Math.min(4, Math.max(1, strokeWidth)) : 2
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const amount =
    value == null || !Number.isFinite(value) ? null : Math.max(0, Math.min(value, limit))

  return (
    <ProgressPrimitive.Root
      {...props}
      render={<span />}
      data-slot="circular-progress"
      aria-label={label}
      value={amount}
      max={limit}
      className={cn(
        'inline-flex shrink-0 align-middle text-(--progress-arc) forced-colors:text-[Highlight]',
        className,
      )}
    >
      {amount === null ? (
        <Spinner size={diameter} strokeWidth={stroke} />
      ) : (
        <svg
          aria-hidden="true"
          data-no-autosize=""
          width={diameter}
          height={diameter}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
        >
          <circle
            cx="10"
            cy="10"
            r="8"
            className="stroke-(--progress-track) forced-colors:stroke-[GrayText]"
          />
          <circle
            cx="10"
            cy="10"
            r="8"
            transform="rotate(-90 10 10)"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - (amount / limit) * 100}
            strokeLinecap={amount === 0 ? 'butt' : 'round'}
            className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-(--duration-progress) motion-safe:ease-in-out"
          />
        </svg>
      )}
    </ProgressPrimitive.Root>
  )
}
