import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '#/lib/utils'

import { controlSizes, iconButtonSizes } from './controlSizes'
import { mergeClassName } from './mergeClassName'

const baseButtonVariants = cva(
  'inline-flex min-w-0 max-w-full cursor-pointer touch-manipulation items-center justify-center border border-transparent leading-snug font-medium tracking-[-0.015em] wrap-anywhere transition-[color,background-color,border-color,box-shadow,scale] motion-reduce:transition-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:not-disabled:not-data-disabled:active:scale-[0.98] disabled:pointer-events-none disabled:opacity-(--opacity-disabled) data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled)',
  {
    variants: {
      variant: {
        default:
          'rounded-full bg-primary text-primary-foreground shadow-primary not-data-disabled:hover:bg-primary-hover',
        secondary:
          'rounded-lg bg-secondary text-secondary-foreground not-data-disabled:hover:bg-accent',
        outline:
          'rounded-full border-border bg-card text-foreground shadow-control not-data-disabled:hover:bg-accent aria-pressed:border-brand/20 aria-pressed:bg-brand-soft aria-pressed:text-brand-text aria-pressed:shadow-none aria-pressed:not-data-disabled:hover:bg-brand-soft',
        ghost:
          'rounded-full text-muted-foreground not-data-disabled:hover:bg-accent not-data-disabled:hover:text-foreground',
        destructive:
          'rounded-full bg-destructive text-destructive-foreground shadow-control not-data-disabled:hover:bg-destructive/90',
      },
      size: controlSizes,
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export type ButtonVariantProps = VariantProps<typeof baseButtonVariants>

export function buttonVariants({
  variant,
  size,
  className,
}: ButtonVariantProps & { className?: string } = {}) {
  return cn(baseButtonVariants({ variant, size }), className)
}

export interface ButtonProps extends ButtonPrimitive.Props, ButtonVariantProps {
  /** Keeps the accessible name and layout stable while an action is pending. */
  loading?: boolean
}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  loading,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      {...props}
      disabled={loading || disabled}
      focusableWhenDisabled={focusableWhenDisabled ?? (loading && !disabled)}
      aria-busy={loading || props['aria-busy']}
      className={mergeClassName(
        className,
        baseButtonVariants({ variant, size }),
        loading && 'relative',
      )}
    >
      {loading === undefined ? (
        children
      ) : (
        <>
          <span
            className={cn(
              'inline-flex min-w-0 items-center justify-center gap-[inherit]',
              loading && 'opacity-0',
            )}
          >
            {children}
          </span>
          {loading && (
            <span
              aria-hidden="true"
              data-slot="spinner"
              className="absolute size-(--icon-size) rounded-full border-2 border-current border-e-transparent motion-safe:animate-spin"
            />
          )}
        </>
      )}
    </ButtonPrimitive>
  )
}

export interface IconButtonProps extends ButtonProps {
  'aria-label': string
}

export function IconButton({
  size = 'default',
  variant = 'ghost',
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      data-slot="icon-button"
      variant={variant}
      size={size}
      className={mergeClassName(
        className,
        iconButtonSizes[size ?? 'default'],
        '[&_svg]:size-(--icon-size)',
      )}
      {...props}
    />
  )
}
