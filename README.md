# Spotly App Frontend

Spotly is a viral waitlist tool frontend built with Next.js App Router. This app powers:

- Founder dashboard (`/dashboard`, `/campaigns`, `/settings`)
- Public waitlist pages (`/w/[slug]`)
- Embeddable iframe widget (`/embed/[id]`) + script (`/embed.js`)

## Tech Stack

- Next.js 16 + App Router
- TypeScript (strict)
- Tailwind CSS
- Supabase Auth (`@supabase/ssr`)
- Framer Motion

## Environment Variables

Required:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Legacy fallback (optional):

- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional (defaults keep mocks enabled locally):

- `NEXT_PUBLIC_USE_MOCK` (default: `true`)
- `NEXT_PUBLIC_API_URL` (default: `http://localhost:3001`)
- `NEXT_PUBLIC_APP_URL` (default: `http://localhost:3000`)
- `NEXT_PUBLIC_MOCK_DELAY_MS` (default: `120`)

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Validation

```bash
npm run lint
npm run build
```

## Notes

- API calls are centralized in `lib/api.ts` and use a `USE_MOCK` toggle.
- Mock implementations live under `lib/mocks/*`.
- Auth protection and redirects are handled in `middleware.ts`.
