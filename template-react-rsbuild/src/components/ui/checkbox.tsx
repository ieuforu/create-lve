import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'

import { cn } from '#/lib/utils'

export type CheckboxProps = CheckboxPrimitive.Root.Props

export function Checkbox({ className, ...props }: CheckboxProps) {
  const baseClass =
    'inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-input bg-card text-brand-foreground shadow-input transition-[background-color,border-color,box-shadow] outline-none select-none hover:border-muted-foreground/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-checked:border-brand data-checked:bg-brand data-indeterminate:border-brand data-indeterminate:bg-brand data-disabled:cursor-not-allowed data-disabled:opacity-45'

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={
        typeof className === 'function'
          ? (state) => cn(baseClass, className(state))
          : cn(baseClass, className)
      }
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
                <path
                  d="M2.75 6h6.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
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
