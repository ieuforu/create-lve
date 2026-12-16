import { afterEach, describe, expect, it, rs } from '@rstest/core'

import { ApiError, apiGet, apiPost, TimeoutError } from '#/lib/http'

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

describe('http', () => {
  it('appends query params and parses JSON responses', async () => {
    const mockFetch = rs.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    globalThis.fetch = mockFetch

    const data: { ok: boolean } = await apiGet<{ ok: boolean }>('/users', {
      query: { page: 2, active: true, skipped: undefined, empty: null },
    })

    expect(data).toEqual({ ok: true })
    expect(mockFetch).toHaveBeenCalledTimes(1)
    expect(mockFetch.mock.calls[0]?.[0]).toBe('/api/users?page=2&active=true')
  })

  it('returns plain text for non-JSON 2xx responses', async () => {
    globalThis.fetch = rs.fn<typeof fetch>().mockResolvedValue(
      new Response('ok', {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
      }),
    )

    const text = await apiGet<string>('/health')
    expect(text).toBe('ok')
  })

  it('sends JSON body and returns undefined for 204 responses', async () => {
    const mockFetch = rs.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }))
    globalThis.fetch = mockFetch

    const data = await apiPost('/items', { json: { name: 'demo' } })

    expect(data).toBeUndefined()
    const init = mockFetch.mock.calls[0]?.[1]
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe(JSON.stringify({ name: 'demo' }))
    expect(new Headers(init?.headers).get('content-type')).toBe('application/json')
  })

  it('throws ApiError with server message on non-2xx responses', async () => {
    globalThis.fetch = rs.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Forbidden resource', code: 'E_FORBIDDEN' }), {
        status: 403,
        statusText: 'Forbidden',
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    let caught: unknown
    try {
      await apiGet('/secret')
    } catch (error) {
      caught = error
    }

    expect(caught).toBeInstanceOf(ApiError)
    const apiError = caught as ApiError
    expect(apiError.status).toBe(403)
    expect(apiError.message).toBe('Forbidden resource')
    expect(apiError.body).toEqual({ message: 'Forbidden resource', code: 'E_FORBIDDEN' })
  })

  it('throws TimeoutError when request exceeds timeout', async () => {
    globalThis.fetch = rs.fn<typeof fetch>().mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(init.signal?.reason ?? new DOMException('Aborted', 'AbortError'))
          })
        }),
    )

    await expect(apiGet('/slow', { timeout: 20 })).rejects.toBeInstanceOf(TimeoutError)
  })

  it('throws TimeoutError when response body stream exceeds timeout', async () => {
    globalThis.fetch = rs.fn<typeof fetch>().mockImplementation((_input, init) =>
      Promise.resolve({
        ok: true,
        status: 200,
        headers: new Headers({ 'Content-Type': 'application/json' }),
        text: () =>
          new Promise<string>((_resolve, reject) => {
            const abort = () => {
              reject(init?.signal?.reason ?? new DOMException('Timed out', 'TimeoutError'))
            }
            if (init?.signal?.aborted) {
              abort()
              return
            }
            init?.signal?.addEventListener('abort', abort, { once: true })
          }),
      } as unknown as Response),
    )

    await expect(apiGet('/slow-body', { timeout: 20 })).rejects.toBeInstanceOf(TimeoutError)
  })
})
