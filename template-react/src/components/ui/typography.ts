// Compose with cn. Color, alignment and HTML semantics belong to the caller.
export const typography = {
  heading: 'text-2xl font-semibold tracking-tight text-balance',
  title: 'text-lg leading-snug font-semibold tracking-tight',
  subtitle: 'text-base leading-snug font-semibold tracking-tight',
  body: 'text-(length:--text-body) leading-relaxed',
  description: 'text-sm leading-relaxed text-pretty',
  label: 'text-sm leading-5 font-medium',
  caption: 'text-xs font-medium',
  code: 'font-mono text-(length:--text-compact)',
} as const
