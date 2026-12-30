import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'

import { mergeClassName } from './mergeClassName'

export type CheckboxProps = CheckboxPrimitive.Root.Props

export function Checkbox({ className, ...props }: CheckboxProps) {
  const baseClass =
    'inline-flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-choice-edge bg-transparent text-primary-foreground transition-[background-color,border-color,box-shadow] outline-none select-none not-data-disabled:data-unchecked:hover:border-foreground motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive data-checked:border-primary data-checked:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-invalid:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-(--opacity-disabled)'

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={mergeClassName(className, baseClass)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>
            {state.indeterminate ? (
              <svg viewBox="0 0 12 12" fill="none" className="size-3.5" aria-hidden="true">
                <path
                  d="M2.75 6h6.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" fill="none" className="size-3.5" aria-hidden="true">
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
