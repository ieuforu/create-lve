import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cva, type VariantProps } from 'class-variance-authority'

import { mergeClassName } from './mergeClassName'

const switchTrackVariants = cva(
  'group/switch inline-flex shrink-0 cursor-pointer items-center rounded-full bg-secondary p-0.5 inset-ring inset-ring-border transition-colors motion-reduce:transition-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:inset-ring-destructive data-checked:bg-brand data-invalid:inset-ring-destructive data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled)',
  {
    variants: {
      size: {
        sm: 'h-5 w-8',
        default: 'h-6 w-10',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
)

const switchThumbVariants = cva(
  'pointer-events-none block rounded-full bg-white shadow-xs ring-1 ring-black/6 transition-transform data-checked:bg-brand-foreground data-checked:ring-transparent motion-reduce:transition-none',
  {
    variants: {
      size: {
        sm: 'size-4 data-checked:translate-x-3 rtl:data-checked:-translate-x-3',
        default: 'size-5 data-checked:translate-x-4 rtl:data-checked:-translate-x-4',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
)

export interface SwitchProps
  extends SwitchPrimitive.Root.Props, VariantProps<typeof switchTrackVariants> {}

export function Switch({ className, size = 'default', ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={mergeClassName(className, switchTrackVariants({ size }))}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={switchThumbVariants({ size })} />
    </SwitchPrimitive.Root>
  )
}
