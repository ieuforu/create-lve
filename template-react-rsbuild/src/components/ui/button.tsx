import { Button as ButtonPrimitive } from '@base-ui/react/button'

import { composeClassName, cx } from '#/lib/utils'

import styles from './button.module.css'

export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'default' | 'lg'

export interface ButtonVariantProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

const VARIANT_CLASSES: Record<ButtonVariant, string | undefined> = {
  default: styles.variantDefault,
  secondary: styles.variantSecondary,
  outline: styles.variantOutline,
  ghost: styles.variantGhost,
  destructive: styles.variantDestructive,
}

const SIZE_CLASSES: Record<ButtonSize, string | undefined> = {
  sm: styles.sizeSm,
  default: styles.sizeDefault,
  lg: styles.sizeLg,
}

export function buttonVariants({
  variant = 'default',
  size = 'default',
  className,
}: ButtonVariantProps & { className?: string } = {}) {
  return cx(styles.root, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className)
}

export interface ButtonProps extends ButtonPrimitive.Props, ButtonVariantProps {}

export function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={composeClassName(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
