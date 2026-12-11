import { useSyncExternalStore } from 'react'

import type { Store } from './store'

export function useStore<T, S>(store: Store<T>, select: (state: T) => S): S {
  return useSyncExternalStore(store.subscribe, () => select(store.getState()))
}
