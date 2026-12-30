import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '#/lib/utils'
import { inlineLabel } from './inlineLabel'
import { Spinner } from './spinner'
import styles from './statusTone.module.css'

const baseBadgeVariants = cva(
  [
    'inline-flex min-w-0 max-w-full items-center justify-center gap-1 rounded-sm px-(--badge-inset) align-middle font-semibold wrap-anywhere forced-colors:outline',
    '[&>svg:first-child:not(:only-child)]:-ms-px [&>svg:last-child:not(:only-child)]:-me-px',
    '[&>svg]:shrink-0 [&>svg:not([data-no-autosize])]:size-(--badge-icon-size)',
  ],
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        brand: [styles.badge, styles.info],
        secondary: 'bg-soft text-foreground',
        outline: 'inset-ring inset-ring-input text-muted-foreground',
        success: [styles.badge, styles.success],
        warning: [styles.badge, styles.warning],
        destructive: [styles.badge, styles.danger],
      },
      size: {
        sm: 'min-h-5 text-xs/5 [--badge-gutter:0.3125rem] [--badge-icon-size:0.75rem]',
        md: 'min-h-5.5 text-sm/5 [--badge-gutter:0.375rem] [--badge-icon-size:1rem]',
        lg: 'min-h-6 rounded-[calc(1.5*var(--spacing))] text-sm/5 [--badge-gutter:0.5rem] [--badge-icon-size:1rem]',
      },
      pill: {
        false: '[--badge-inset:var(--badge-gutter)]',
        true: 'rounded-full [--badge-inset:round(calc(var(--badge-gutter)*1.33),0.5px)]',
      },
      align: {
        box: '',
        text: '-ms-(--badge-inset)',
      },
    },
    defaultVariants: {
      variant: 'secondary',
      size: 'sm',
      pill: false,
      align: 'box',
    },
  },
)

export type BadgeVariantProps = VariantProps<typeof baseBadgeVariants>

export function badgeVariants({
  className,
  ...options
}: BadgeVariantProps & { className?: string } = {}) {
  return cn(baseBadgeVariants(options), className)
}

const dotVariants = cva('size-1.5 shrink-0 rounded-full', {
  variants: {
    variant: {
      default: 'bg-primary-foreground',
      brand: 'bg-brand',
      secondary: 'bg-muted-foreground',
      outline: 'bg-muted-foreground',
      success: 'bg-success',
      warning: 'bg-warning',
      destructive: 'bg-destructive',
    },
  },
  defaultVariants: {
    variant: 'secondary',
  },
})

export interface BadgeProps extends ComponentProps<'span'>, BadgeVariantProps {
  dot?: boolean
  /** Replace the status dot with a spinner while keeping the label readable. */
  loading?: boolean
}

export function Badge({
  className,
  variant = 'secondary',
  size,
  align,
  pill,
  dot = false,
  loading = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={badgeVariants({ variant, size, align, pill, className })}
      {...props}
      aria-busy={loading || props['aria-busy']}
    >
      {loading ? (
        <Spinner size={size === 'lg' ? 14 : 12} className="me-0.5" />
      ) : dot ? (
        <span aria-hidden="true" className={dotVariants({ variant })} />
      ) : null}
      {inlineLabel(children)}
    </span>
  )
}
