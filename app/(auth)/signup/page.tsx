'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createBrowserClient } from '@/lib/supabase-browser'
import { Spinner } from '@/components/ui/spinner'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const supabase = createBrowserClient()
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (authError) {
        setError(authError.message)
        return
      }

      router.push('/dashboard')
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] px-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm"
      >
        {/* Wordmark */}
        <div className="mb-10 text-center">
          <a
            href="https://spotly.so"
            className="font-display text-xl font-medium text-[#F5F5F5] transition-opacity hover:opacity-80"
          >
            Spotly
          </a>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[#222222] bg-[#111111] p-8">
          <h1 className="font-display text-[32px] leading-tight text-[#F5F5F5]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[#666666]">
            Start building viral waitlists
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs text-[#666666]">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none transition-colors focus:border-[#E8FF59] disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs text-[#666666]">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                placeholder="Min. 8 characters"
                className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none transition-colors focus:border-[#E8FF59] disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-xs text-[#666666]">
                Confirm password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none transition-colors focus:border-[#E8FF59] disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E8FF59] px-4 py-3 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading && <Spinner size="sm" className="text-black" />}
              Create account
            </button>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-sm text-red-400"
              >
                {error}
              </motion.p>
            )}
          </form>

          <p className="mt-4 text-center text-xs text-[#444444]">
            By signing up you agree to our{' '}
            <a href="https://spotly.so/terms" className="underline transition-opacity hover:opacity-80">
              Terms of Service
            </a>
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-[#666666]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#E8FF59] transition-opacity hover:opacity-80">
            Sign in →
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
