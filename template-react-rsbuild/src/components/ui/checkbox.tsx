import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'

import { composeClassName } from '#/lib/utils'

import styles from './checkbox.module.css'

export type CheckboxProps = CheckboxPrimitive.Root.Props

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={composeClassName(styles.root, className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className={styles.indicator}
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <svg viewBox="0 0 12 12" fill="none" className={styles.icon} aria-hidden="true">
                <path
                  d="M2.75 6h6.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" fill="none" className={styles.icon} aria-hidden="true">
                <path
                  d="M2.5 6.25 4.85 8.6 9.5 3.6"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}
