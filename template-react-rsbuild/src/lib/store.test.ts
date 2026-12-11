import { describe, expect, it, rs } from '@rstest/core'

import { createStore } from '#/lib/store'

describe('createStore', () => {
  it('notifies subscribers only when state changes', () => {
    const store = createStore({ count: 0 })
    const listener = rs.fn()
    const unsubscribe = store.subscribe(listener)

    store.setState(store.getState())
    expect(listener).not.toHaveBeenCalled()

    store.setState((prev) => ({ count: prev.count + 1 }))
    expect(store.getState()).toEqual({ count: 1 })
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    store.setState({ count: 2 })
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
