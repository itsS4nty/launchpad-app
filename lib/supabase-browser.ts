// ── Spotly — Supabase browser client ───────────────────────────────

import { createBrowserClient as createSupaBrowserClient } from '@supabase/ssr'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/config'

/**
 * Browser client — used in client components.
 * Safe to call multiple times; Supabase deduplicates internally.
 */
export function createBrowserClient() {
  return createSupaBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY)
}
