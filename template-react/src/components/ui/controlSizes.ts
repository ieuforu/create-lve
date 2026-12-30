// Shared by Button, Input and SelectTrigger. Let wrapped labels grow.
export const controlSizes = {
  sm: 'min-h-(--control-sm) py-(--control-padding-y-sm) text-(length:--text-compact)/4.5',
  default: 'min-h-(--control-md) py-1 text-sm/5',
  lg: 'min-h-(--control-lg) py-(--control-padding-y-lg) text-(length:--text-body)/5.5',
} as const

export const buttonSizes = {
  sm: [controlSizes.sm, '[--button-gutter:calc(var(--control-padding)-var(--spacing))]'],
  default: [controlSizes.default, '[--button-gutter:var(--control-padding)]'],
  lg: [controlSizes.lg, '[--button-gutter:calc(var(--control-padding)+var(--spacing))]'],
} satisfies Record<keyof typeof controlSizes, string[]>

export const iconButtonSizes = {
  sm: 'size-(--control-sm) shrink-0 p-0 [--button-gutter:calc((var(--control-sm)-var(--icon-size))/2)]',
  default:
    'size-(--control-md) shrink-0 p-0 [--button-gutter:calc((var(--control-md)-var(--icon-size))/2)]',
  lg: 'size-(--control-lg) shrink-0 p-0 [--button-gutter:calc((var(--control-lg)-var(--icon-size))/2)]',
} satisfies Record<keyof typeof controlSizes, string>

// Share surface and validation states across editable fields and popup triggers.
// Each control owns its focus cue and disabled pointer behavior.
export const fieldBase = [
  'w-full min-w-0 border tracking-normal text-foreground motion-reduce:transition-none',
  'disabled:bg-muted/70 disabled:text-muted-foreground data-disabled:bg-muted/70 data-disabled:text-muted-foreground',
  'aria-invalid:border-destructive data-invalid:border-destructive',
]

export const fieldVariants = {
  outline:
    'border-input bg-transparent not-disabled:not-data-disabled:not-aria-invalid:not-data-invalid:not-focus:hover:border-input-hover not-aria-invalid:not-data-invalid:data-popup-open:border-input-hover',
  soft: 'border-transparent bg-soft',
} as const
