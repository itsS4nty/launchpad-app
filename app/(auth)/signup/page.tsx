'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/components/ui/toast'
import { createBrowserClient } from '@/lib/supabase'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { show } = useToast()

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    const supabase = createBrowserClient()
    const { error: authError } = await supabase.auth.signUp({ email, password })

    if (authError) {
      setError(authError.message)
      show('Could not create account', 'error')
      setLoading(false)
      return
    }

    show('Account created successfully', 'success')
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#222222] bg-[#111111] p-8">
        <a href="https://spotly.so" className="block text-center text-lg font-medium text-[#F5F5F5]">
          Spotly
        </a>

        <h1 className="mt-6 text-center font-display text-4xl text-[#F5F5F5]">Create your account</h1>
        <p className="mt-2 text-center text-sm text-[#666666]">Get your campaigns live in minutes.</p>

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
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            disabled={loading}
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5]"
          />
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm password"
            disabled={loading}
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5]"
          />

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E8FF59] px-4 py-3 font-medium text-black disabled:opacity-60"
          >
            {loading ? <Spinner size="sm" /> : null}
            Create account
          </button>

          {error ? <p className="text-sm text-red-400">{error}</p> : null}
        </form>

        <p className="mt-3 text-xs text-[#666666]">By signing up you agree to our Terms of Service</p>

        <p className="mt-5 text-center text-sm text-[#666666]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#E8FF59] hover:underline">
            Sign in →
          </Link>
        </p>
      </div>
    </main>
  )
}
