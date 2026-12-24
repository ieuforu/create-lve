// Shared by Button, Input and SelectTrigger. Let wrapped labels grow.
export const controlSizes = {
  sm: 'min-h-(--control-sm) gap-1 px-[calc(var(--control-padding)-var(--spacing))] py-(--control-padding-y-sm) text-(length:--text-compact)',
  default: 'min-h-(--control-md) gap-2 px-(--control-padding) py-1 text-sm',
  lg: 'min-h-(--control-lg) gap-2 px-[calc(var(--control-padding)+var(--spacing))] py-(--control-padding-y-lg) text-(length:--text-body)',
} as const

export const iconButtonSizes = {
  sm: 'size-(--control-sm) shrink-0 p-0',
  default: 'size-(--control-md) shrink-0 p-0',
  lg: 'size-(--control-lg) shrink-0 p-0',
} satisfies Record<keyof typeof controlSizes, string>
