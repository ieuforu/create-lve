import { cn } from '#/lib/utils'

export interface SkeletonProps {
  round?: boolean
  className?: string
}

export function Skeleton({ round, className }: SkeletonProps) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        'block bg-border motion-safe:animate-pulse forced-colors:bg-[GrayText] forced-colors:forced-color-adjust-none',
        round ? 'size-9 shrink-0 rounded-full' : 'h-3.5 rounded-sm',
        className,
      )}
    />
  )
}
