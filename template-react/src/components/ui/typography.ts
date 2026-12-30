// Compose with cn. Color, alignment and HTML semantics belong to the caller.
export const typography = {
  heading: 'text-2xl/7 font-semibold text-balance',
  title: 'text-lg/6.5 font-semibold text-balance',
  subtitle: 'text-base/6 font-semibold text-balance',
  body: 'text-base/6 font-normal text-pretty',
  description: 'text-sm/5 font-normal text-pretty',
  label: 'text-sm/5 font-medium',
  caption: 'text-xs/4.5 font-normal',
  code: 'font-mono text-(length:--text-compact)/5 font-normal',
} as const
