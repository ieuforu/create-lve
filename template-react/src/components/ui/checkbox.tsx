import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'

import styles from './checkbox.module.css'
import { mergeClassName } from './mergeClassName'

export type CheckboxProps = CheckboxPrimitive.Root.Props

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={mergeClassName(
        className,
        styles.control,
        'relative inline-flex size-4.5 after:absolute after:-inset-1 after:rounded-sm shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-sm border select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled) data-readonly:cursor-default',
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        keepMounted
        aria-hidden="true"
        className="pointer-events-none flex items-center justify-center"
      >
        <svg
          viewBox="0 0 12 12"
          fill="none"
          className="size-4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path className={styles.check} d="M2.5 6 5 8.5 9.75 3.75" />
          <path className={styles.dash} d="M3 6h6" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
