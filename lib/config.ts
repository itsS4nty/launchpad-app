export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false'

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''

export const SUPABASE_PUBLISHABLE_KEY =
	process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

export const SUPABASE_ANON_KEY = SUPABASE_PUBLISHABLE_KEY

export const NODE_ENV = process.env.NODE_ENV ?? 'development'

export const IS_DEV = NODE_ENV === 'development'

const parsedMockDelay = Number(process.env.NEXT_PUBLIC_MOCK_DELAY_MS)

export const MOCK_DELAY_MS = Number.isFinite(parsedMockDelay) ? Math.max(0, parsedMockDelay) : 40
