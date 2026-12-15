import type { ComponentProps } from 'react'

import { cx } from '#/lib/utils'

import styles from './badge.module.css'

export type BadgeVariant = 'default' | 'brand' | 'secondary' | 'outline' | 'success' | 'destructive'

const VARIANT_CLASSES: Record<BadgeVariant, string | undefined> = {
  default: styles.variantDefault,
  brand: styles.variantBrand,
  secondary: styles.variantSecondary,
  outline: styles.variantOutline,
  success: styles.variantSuccess,
  destructive: styles.variantDestructive,
}

export function badgeVariants({
  variant = 'secondary',
  className,
}: { variant?: BadgeVariant; className?: string } = {}) {
  return cx(styles.root, VARIANT_CLASSES[variant], className)
}

export interface BadgeProps extends ComponentProps<'span'> {
  variant?: BadgeVariant
  dot?: boolean
}

export function Badge({
  className,
  variant = 'secondary',
  dot = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={badgeVariants({ variant, className })}
      {...props}
    >
      {dot && <span aria-hidden="true" className={styles.dot} />}
      {children}
    </span>
  )
}
