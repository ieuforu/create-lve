import { Input as InputPrimitive } from '@base-ui/react/input'

import { composeClassName, cx } from '#/lib/utils'

import styles from './input.module.css'

export type InputSize = 'sm' | 'default' | 'lg'
export type InputFont = 'sans' | 'mono'

export interface InputVariantProps {
  size?: InputSize
  font?: InputFont
}

const SIZE_CLASSES: Record<InputSize, string | undefined> = {
  sm: styles.sizeSm,
  default: styles.sizeDefault,
  lg: styles.sizeLg,
}

const FONT_CLASSES: Record<InputFont, string | undefined> = {
  sans: styles.fontSans,
  mono: styles.fontMono,
}

export function inputVariants({
  size = 'default',
  font = 'sans',
  className,
}: InputVariantProps & { className?: string } = {}) {
  return cx(styles.root, SIZE_CLASSES[size], FONT_CLASSES[font], className)
}

export interface InputProps extends Omit<InputPrimitive.Props, 'size'>, InputVariantProps {}

export function Input({ className, size = 'default', font = 'sans', ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      data-size={size}
      data-font={font}
      className={composeClassName(inputVariants({ size, font }), className)}
      {...props}
    />
  )
}
