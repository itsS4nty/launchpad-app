'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/components/ui/toast'
import { createBrowserClient } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { show } = useToast()

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createBrowserClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError(authError.message)
      show('Sign in failed', 'error')
      setLoading(false)
      return
    }

    show('Welcome back', 'success')
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#222222] bg-[#111111] p-8">
        <a href="https://spotly.so" className="block text-center text-lg font-medium text-[#F5F5F5]">
          Spotly
        </a>

        <h1 className="mt-6 text-center font-display text-4xl text-[#F5F5F5]">Welcome back</h1>
        <p className="mt-2 text-center text-sm text-[#666666]">Sign in to your account</p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            disabled={loading}
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5]"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            disabled={loading}
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5]"
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E8FF59] px-4 py-3 font-medium text-black disabled:opacity-60"
          >
            {loading ? <Spinner size="sm" /> : null}
            Sign in
          </button>

          {error ? <p className="text-sm text-red-400">{error}</p> : null}
        </form>

        <p className="mt-6 text-center text-sm text-[#666666]">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="text-[#E8FF59] hover:underline">
            Sign up →
          </Link>
        </p>
      </div>
    </main>
  )
}
