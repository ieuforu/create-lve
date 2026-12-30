import { cn } from '#/lib/utils'

// Use the chevrons' own box so the end inset stays consistent on pill triggers.
export function SelectIndicator({
  size = 'default',
  className,
}: {
  size?: 'sm' | 'default' | 'lg'
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 16"
      fill="none"
      className={cn(
        'shrink-0 text-muted-foreground opacity-75 transition-opacity group-aria-expanded/select:opacity-100 motion-reduce:transition-none',
        size === 'sm' ? 'h-2.75 w-1.75' : 'h-3 w-2',
        className,
      )}
    >
      <path
        d="m1 5 4-3.5L9 5m-8 6 4 3.5L9 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
