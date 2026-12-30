import { createContext, useContext, type ComponentProps } from 'react'

import type { ColorScheme } from '#/lib/theme'

import { useDensity } from './density'

const ThemeContext = createContext<ColorScheme | undefined>(undefined)

export function ThemeScope({ value, ...props }: ComponentProps<'div'> & { value: ColorScheme }) {
  return (
    <ThemeContext value={value}>
      <div {...props} data-theme={value} />
    </ThemeContext>
  )
}

// A portal leaves the DOM scope but stays in the same React tree.
export function usePortalScope() {
  return { 'data-theme': useContext(ThemeContext), 'data-density': useDensity() }
}
