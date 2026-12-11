export class ApiError extends Error {
  status: number
  body: unknown

  constructor(message: string, status: number, body: unknown, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export class TimeoutError extends Error {
  constructor(timeoutMs: number, options?: ErrorOptions) {
    super(`Request timed out after ${timeoutMs}ms`, options)
    this.name = 'TimeoutError'
  }
}

export type QueryParams = Record<string, string | number | boolean | null | undefined>

export interface RequestOptions extends Omit<RequestInit, 'body' | 'method'> {
  baseUrl?: string
  query?: QueryParams
  json?: unknown
  body?: BodyInit | null
  timeout?: number
}

const DEFAULT_TIMEOUT_MS = 15_000
const DEFAULT_API_PREFIX = import.meta.env.PUBLIC_API_URL || '/api'

function buildUrl(path: string, baseUrl: string, query?: QueryParams): string {
  const isAbsolute = /^https?:\/\//.test(path)
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const rawUrl = isAbsolute ? path : `${normalizedBase}${normalizedPath}`

  if (!query) return rawUrl

  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) {
      params.set(key, String(value))
    }
  }

  const search = params.toString()
  if (!search) return rawUrl
  return `${rawUrl}${rawUrl.includes('?') ? '&' : '?'}${search}`
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return undefined
  }

  const text = await response.text()
  if (text === '') return undefined

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json') || contentType.includes('+json')) {
    return JSON.parse(text) as unknown
  }

  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

function extractErrorMessage(body: unknown, response: Response): string {
  if (
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    typeof body.message === 'string' &&
    body.message.trim()
  ) {
    return body.message
  }
  return response.statusText || `HTTP ${response.status}`
}

export async function httpRequest<T = unknown>(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<T | undefined> {
  const {
    baseUrl = DEFAULT_API_PREFIX,
    query,
    json,
    body,
    headers: inputHeaders,
    signal,
    timeout = DEFAULT_TIMEOUT_MS,
    ...rest
  } = options

  const headers = new Headers(inputHeaders)
  let requestBody: BodyInit | null | undefined = body

  if (json !== undefined) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    requestBody = JSON.stringify(json)
  }

  const timeoutSignal = timeout > 0 ? AbortSignal.timeout(timeout) : undefined
  const combinedSignal =
    signal && timeoutSignal ? AbortSignal.any([signal, timeoutSignal]) : (signal ?? timeoutSignal)

  let response: Response
  try {
    response = await fetch(buildUrl(path, baseUrl, query), {
      ...rest,
      method,
      headers,
      body: requestBody,
      signal: combinedSignal,
    })
  } catch (error) {
    if (timeoutSignal?.aborted && !signal?.aborted) {
      throw new TimeoutError(timeout, { cause: error })
    }
    throw error
  }

  if (!response.ok) {
    let errorBody: unknown = null
    try {
      errorBody = await parseResponseBody(response)
    } catch {
      errorBody = null
    }
    throw new ApiError(extractErrorMessage(errorBody, response), response.status, errorBody)
  }

  if (response.status === 204 || response.status === 205) {
    return undefined
  }

  let text: string
  try {
    text = await response.text()
  } catch (error) {
    if (timeoutSignal?.aborted && !signal?.aborted) {
      throw new TimeoutError(timeout, { cause: error })
    }
    throw error
  }
  if (text === '') return undefined

  return JSON.parse(text) as T
}

export function apiGet<T = unknown>(
  path: string,
  options?: RequestOptions,
): Promise<T | undefined> {
  return httpRequest<T>('GET', path, options)
}

export function apiPost<T = unknown>(
  path: string,
  options?: RequestOptions,
): Promise<T | undefined> {
  return httpRequest<T>('POST', path, options)
}

export function apiPut<T = unknown>(
  path: string,
  options?: RequestOptions,
): Promise<T | undefined> {
  return httpRequest<T>('PUT', path, options)
}

export function apiPatch<T = unknown>(
  path: string,
  options?: RequestOptions,
): Promise<T | undefined> {
  return httpRequest<T>('PATCH', path, options)
}

export function apiDelete<T = unknown>(
  path: string,
  options?: RequestOptions,
): Promise<T | undefined> {
  return httpRequest<T>('DELETE', path, options)
}
