import { Toolbar as ToolbarPrimitive } from '@base-ui/react/toolbar'

import { buttonVariants, type ButtonVariantProps } from './button'
import { mergeClassName } from './mergeClassName'

export function Toolbar({ className, ...props }: ToolbarPrimitive.Root.Props) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      className={mergeClassName(
        className,
        '@container/toolbar flex w-full min-w-0 flex-wrap items-center gap-1 data-[orientation=vertical]:flex-col',
      )}
      {...props}
    />
  )
}

export interface ToolbarButtonProps extends ToolbarPrimitive.Button.Props, ButtonVariantProps {}

export function ToolbarButton({
  className,
  size,
  variant = 'ghost',
  ...props
}: ToolbarButtonProps) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      className={mergeClassName(
        className,
        buttonVariants({ size, variant }),
        '@max-sm/toolbar:[--control-padding:calc(3*var(--spacing))] pointer-coarse:min-h-11 pointer-coarse:min-w-[min(100%,2.75rem)]',
        variant === 'ghost' && 'aria-pressed:bg-brand-soft aria-pressed:text-brand-text',
      )}
      {...props}
    />
  )
}

export function ToolbarSeparator({ className, ...props }: ToolbarPrimitive.Separator.Props) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={mergeClassName(
        className,
        'shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px @max-sm/toolbar:data-[orientation=vertical]:hidden',
      )}
      {...props}
    />
  )
}
