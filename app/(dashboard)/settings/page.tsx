'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { createBrowserClient } from '@/lib/supabase-browser'
import { Spinner } from '@/components/ui/spinner'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'

export default function AccountSettingsPage() {
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? '')
      setDisplayName(
        (data.user?.user_metadata?.display_name as string) ?? '',
      )
    })
  }, [])

  async function saveProfile() {
    setSavingProfile(true)
    try {
      const supabase = createBrowserClient()
      await supabase.auth.updateUser({
        data: { display_name: displayName },
      })
      toast.show('Profile saved!', 'success')
    } catch {
      toast.show('Failed to save profile', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  async function updatePassword() {
    setPasswordError(null)

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setSavingPassword(true)
    try {
      const supabase = createBrowserClient()
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (error) {
        setPasswordError(error.message)
        return
      }
      toast.show('Password updated!', 'success')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      setPasswordError('Failed to update password')
    } finally {
      setSavingPassword(false)
    }
  }

  // Mock plan data
  const plan = 'launch'
  const usage = {
    activeCampaigns: { current: 2, limit: 5 },
    totalSignups: { current: 847, limit: 5000 },
    rewardTiers: { current: 3, limit: 10 },
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-2xl"
    >
      <h1 className="font-display text-2xl text-[#F5F5F5]">Settings</h1>

      {/* Profile */}
      <section className="mt-8">
        <h2 className="text-lg font-medium text-[#F5F5F5]">Profile</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">Email</label>
            <input
              type="email"
              value={email}
              readOnly
              className="w-full rounded-xl border border-[#222222] bg-[#161616] px-4 py-3 text-sm text-[#999999] outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">
              Display name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
            />
          </div>
          <button
            onClick={saveProfile}
            disabled={savingProfile}
            className="flex items-center gap-2 rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {savingProfile && <Spinner size="sm" className="text-black" />}
            Save
          </button>
        </div>
      </section>

      <hr className="my-8 border-[#1A1A1A]" />

      {/* Plan */}
      <section>
        <h2 className="text-lg font-medium text-[#F5F5F5]">Plan</h2>
        <div className="mt-4 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#F5F5F5]">Current plan:</span>
            <Badge variant="lime">{plan.charAt(0).toUpperCase() + plan.slice(1)}</Badge>
          </div>

          <div className="rounded-xl border border-[#222222] bg-[#111111]">
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(usage).map(([key, val]) => (
                  <tr key={key} className="border-b border-[#1A1A1A] last:border-0">
                    <td className="px-4 py-3 text-[#999999]">
                      {key === 'activeCampaigns'
                        ? 'Active campaigns'
                        : key === 'totalSignups'
                          ? 'Total signups'
                          : 'Reward tiers'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#F5F5F5]">
                      {val.current.toLocaleString()} / {val.limit.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <a
            href="https://spotly.so/#pricing"
            className="inline-flex rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
          >
            Upgrade plan →
          </a>
        </div>
      </section>

      <hr className="my-8 border-[#1A1A1A]" />

      {/* Security */}
      <section>
        <h2 className="text-lg font-medium text-[#F5F5F5]">Security</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">
              Current password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">
              New password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
            />
          </div>

          {passwordError && (
            <p className="text-sm text-red-400">{passwordError}</p>
          )}

          <button
            onClick={updatePassword}
            disabled={savingPassword}
            className="flex items-center gap-2 rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {savingPassword && <Spinner size="sm" className="text-black" />}
            Update password
          </button>
        </div>
      </section>
    </motion.div>
  )
}
