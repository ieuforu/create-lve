// Classify absolute web URLs identically during server rendering and hydration.
export function isExternalHref(href: string) {
  return /^https?:\/\//i.test(href)
}

export function newTabRel(rel = '') {
  const tokens = rel
    .split(/\s+/)
    .filter((token) => token && !/^(opener|noopener|noreferrer)$/i.test(token))
  return [...tokens, 'noopener', 'noreferrer'].join(' ')
}
