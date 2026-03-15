// ── Spotly — centralised config ─────────────────────────────────────

export const USE_MOCK =
  process.env.NEXT_PUBLIC_USE_MOCK === 'true'

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

export const MOCK_DELAY_MS =
  Number(process.env.NEXT_PUBLIC_MOCK_DELAY_MS ?? 600)

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
