// ── Spotly — typed HTTP client ──────────────────────────────────────

import { API_URL } from '@/lib/config'
import type { ApiResponse, RequestOptions } from '@/lib/types'
import { createBrowserClient } from '@/lib/supabase-browser'

async function request<T>(
  path: string,
  opts: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, headers = {} } = opts

  try {
    const supabase = createBrowserClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    const finalHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    }

    if (session?.access_token) {
      finalHeaders['Authorization'] = `Bearer ${session.access_token}`
    }

    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}))
      const message =
        (errBody as Record<string, unknown>)?.error ??
        (errBody as Record<string, unknown>)?.message ??
        `Request failed with status ${res.status}`
      return { data: null, error: String(message) }
    }

    // 204 No Content
    if (res.status === 204) {
      return { data: null, error: null }
    }

    const data = (await res.json()) as T
    return { data, error: null }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (process.env.NODE_ENV === 'development') {
      console.error(`[client] ${method} ${path}`, message)
    }
    return { data: null, error: message }
  }
}

export const client = {
  get: <T>(path: string, opts?: RequestOptions) =>
    request<T>(path, { ...opts, method: 'GET' }),

  post: <T>(path: string, body: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, method: 'POST', body }),

  patch: <T>(path: string, body: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, method: 'PATCH', body }),

  put: <T>(path: string, body: unknown, opts?: RequestOptions) =>
    request<T>(path, { ...opts, method: 'PUT', body }),

  delete: <T>(path: string, opts?: RequestOptions) =>
    request<T>(path, { ...opts, method: 'DELETE' }),
}
