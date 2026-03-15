// ── Spotly — Supabase server client ────────────────────────────────

import { createServerClient as createSupaServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/config'

/**
 * Server client — used in server components & route handlers.
 * Must be called inside a request context where `cookies()` is available.
 */
export async function createServerClient() {
  const cookieStore = await cookies()

  return createSupaServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          )
        } catch {
          // setAll can fail in Server Components (read-only cookies).
          // This is expected — the middleware handles cookie refresh.
        }
      },
    },
  })
}
