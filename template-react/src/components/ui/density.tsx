import { createContext, useContext, type ComponentProps } from 'react'

type DensityValue = 'compact' | 'default'
const DensityContext = createContext<DensityValue | undefined>(undefined)

// Portals leave the DOM subtree but retain the nearest React scope.
export function useDensity() {
  return useContext(DensityContext)
}

export function Density({ value, ...props }: ComponentProps<'div'> & { value: DensityValue }) {
  return (
    <DensityContext value={value}>
      <div {...props} data-density={value} />
    </DensityContext>
  )
}
