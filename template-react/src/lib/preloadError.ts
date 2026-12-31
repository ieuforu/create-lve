const preloadErrors = new WeakSet<Error>()

export function trackPreloadError({ payload }: VitePreloadErrorEvent) {
  if (!(payload instanceof Error) || preloadErrors.has(payload)) return
  preloadErrors.add(payload)

  // Native import failures are TypeErrors. Prefix their messages before Vite
  // rethrows so TanStack Router leaves reloading to the user.
  if (payload instanceof TypeError) {
    Reflect.set(payload, 'message', `Asset load failed: ${payload.message}`)
  }
}

export function isPreloadError(error: unknown) {
  return error instanceof Error && preloadErrors.has(error)
}
