// ── Spotly — Supabase client setup ─────────────────────────────────
// Re-exports for convenience. Use the specific imports if tree-shaking
// or server/client isolation is important.

export { createBrowserClient } from '@/lib/supabase-browser'
export { createServerClient } from '@/lib/supabase-server'
