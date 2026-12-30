import { cn } from '#/lib/utils'

// Use the chevrons' own box so the end inset stays consistent on pill triggers.
export function SelectIndicator({
  size = 'default',
  className,
  chevron = false,
}: {
  chevron?: boolean
  size?: 'sm' | 'default' | 'lg'
  className?: string
}) {
  const dimensions = chevron
    ? size === 'sm'
      ? 'h-1.25 w-2.25'
      : 'h-1.5 w-2.75'
    : size === 'sm'
      ? 'h-2.75 w-1.75'
      : 'h-3 w-2'
  return (
    <svg
      aria-hidden="true"
      viewBox={chevron ? '0 0 12 7' : '0 0 10 16'}
      fill="none"
      className={cn(
        'shrink-0 text-muted-foreground opacity-75 transition-opacity group-aria-expanded/select:opacity-100 motion-reduce:transition-none',
        dimensions,
        className,
      )}
    >
      <path
        d={chevron ? 'm1 1 5 5 5-5' : 'm1 5 4-3.5L9 5m-8 6 4 3.5L9 11'}
        stroke="currentColor"
        strokeWidth={chevron ? 1.75 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
