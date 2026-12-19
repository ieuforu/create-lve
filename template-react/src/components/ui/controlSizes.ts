// Shared by Button, Input and SelectTrigger. Let wrapped labels grow.
export const controlSizes = {
  sm: 'min-h-8 gap-1 px-3 py-1 text-(length:--text-compact)',
  default: 'min-h-9 gap-2 px-4 py-1 text-sm',
  lg: 'min-h-10 gap-2 px-5 py-2 text-(length:--text-body)',
} as const
