import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cva, type VariantProps } from 'class-variance-authority'

import { mergeClassName } from './mergeClassName'

const switchTrackVariants = cva(
  'group/switch relative inline-flex after:absolute after:-inset-1 after:rounded-full shrink-0 cursor-pointer touch-manipulation items-center rounded-full bg-(--switch-track) transition-colors duration-(--duration-switch) ease-(--ease-switch) not-data-disabled:not-data-readonly:data-unchecked:hover:bg-(--switch-hover) motion-reduce:transition-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:inset-ring aria-invalid:inset-ring-destructive data-checked:bg-(--switch-checked) data-invalid:inset-ring data-invalid:inset-ring-destructive data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled) data-readonly:cursor-default forced-colors:forced-color-adjust-none forced-colors:bg-[CanvasText] forced-colors:data-checked:bg-[Highlight] forced-colors:focus-visible:outline-[Highlight]',
  {
    variants: {
      size: {
        sm: 'h-4 w-7 p-0.5',
        default: 'h-4.75 w-8 p-0.75',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
)

const switchThumbVariants = cva(
  'pointer-events-none block rounded-full bg-white shadow-[0_1px_2px_#0003] transition-transform duration-(--duration-switch) ease-(--ease-switch) motion-reduce:transition-none motion-safe:group-[:active:not([data-disabled],[data-readonly])]/switch:scale-x-110 forced-colors:bg-[Canvas] forced-colors:data-checked:bg-[HighlightText]',
  {
    variants: {
      size: {
        sm: 'size-3 data-checked:translate-x-3 rtl:data-checked:-translate-x-3',
        default: 'size-3.25 data-checked:translate-x-3.25 rtl:data-checked:-translate-x-3.25',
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
