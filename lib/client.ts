import { API_URL, IS_DEV } from './config'
import { createBrowserClient } from './supabase'

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  headers?: Record<string, string>
}

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  const baseUrl = API_URL.replace(/\/$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (typeof window !== 'undefined') {
      const supabase = createBrowserClient()
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }
    }

    const response = await fetch(`${baseUrl}${normalizedPath}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })

    if (!response.ok) {
      const errorBody = await response.text()
      const errorMessage = errorBody || `Request failed with ${response.status}`
      if (IS_DEV) {
        console.error(`[Spotly API] ${options.method ?? 'GET'} ${normalizedPath}:`, errorMessage)
      }
      return { data: null, error: errorMessage }
    }

    if (response.status === 204) {
      return { data: null as T | null, error: null }
    }

    const payload = (await response.json()) as T
    return { data: payload, error: null }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected API error'
    if (IS_DEV) {
      console.error(`[Spotly API] ${options.method ?? 'GET'} ${normalizedPath}:`, message)
    }
    return { data: null, error: message }
  }
}

export const client = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, body, method: 'POST' }),
  patch: <T>(path: string, body: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, body, method: 'PATCH' }),
  put: <T>(path: string, body: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, body, method: 'PUT' }),
  delete: <T>(path: string, opts?: RequestOptions) => request<T>(path, { ...opts, method: 'DELETE' }),
}
