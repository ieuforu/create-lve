import { Progress as ProgressPrimitive } from '@base-ui/react/progress'

import { cn } from '#/lib/utils'

export interface ProgressProps {
  label: string
  value: number
  max?: number
  'aria-valuetext'?: string
  className?: string
}

export function Progress({ label, value, max = 100, className, ...props }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      {...props}
      render={<span />}
      data-slot="progress"
      aria-label={label}
      value={Number.isFinite(value) ? value : 0}
      max={Number.isFinite(max) && max > 0 ? max : 100}
      className={cn(
        'block h-[5px] w-full overflow-hidden rounded-full bg-border forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none',
        className,
      )}
    >
      <ProgressPrimitive.Indicator
        render={<span />}
        data-slot="progress-indicator"
        className="block rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-(--duration-indicator) motion-safe:ease-emphasized forced-colors:bg-[Highlight]"
      />
    </ProgressPrimitive.Root>
  )
}
