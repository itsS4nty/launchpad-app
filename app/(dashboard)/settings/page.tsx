'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/components/ui/toast'
import { getCampaigns, getRewardTiers } from '@/lib/api'
import { createBrowserClient } from '@/lib/supabase'
import type { Campaign } from '@/lib/types'

const limits: Record<Campaign['plan'], { activeCampaigns: number; signups: number; tiers: number }> = {
  starter: { activeCampaigns: 2, signups: 1000, tiers: 3 },
  launch: { activeCampaigns: 5, signups: 10000, tiers: 10 },
  pro: { activeCampaigns: 25, signups: 100000, tiers: 50 },
  founder_pass: { activeCampaigns: 999, signups: 9999999, tiers: 999 },
}

export default function AccountSettingsPage() {
  const supabase = createBrowserClient()
  const { show } = useToast()

  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [tierCount, setTierCount] = useState(0)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingSecurity, setSavingSecurity] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser()
      setEmail(data.user?.email ?? '')
      setDisplayName((data.user?.user_metadata?.display_name as string | undefined) ?? '')

      const campaignsData = await getCampaigns()
      setCampaigns(campaignsData)
      const tiers = await Promise.all(campaignsData.map((campaign) => getRewardTiers(campaign.id)))
      setTierCount(tiers.flat().length)
    }

    void load()
  }, [supabase.auth])

  const currentPlan: Campaign['plan'] = campaigns[0]?.plan ?? 'starter'
  const usage = useMemo(() => {
    const active = campaigns.filter((campaign) => campaign.status === 'active').length
    const signups = campaigns.reduce((acc, campaign) => acc + campaign.totalSignups, 0)
    return { active, signups }
  }, [campaigns])

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Settings</h1>

      <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
        <h2 className="text-lg font-medium">Profile</h2>
        <div>
          <p className="mb-1 text-xs text-[#666666]">Email</p>
          <input value={email} readOnly className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3" />
        </div>
        <div>
          <p className="mb-1 text-xs text-[#666666]">Display name</p>
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
          />
        </div>
        <button
          onClick={async () => {
            setSavingProfile(true)
            const { error } = await supabase.auth.updateUser({ data: { display_name: displayName } })
            setSavingProfile(false)
            show(error ? error.message : 'Profile saved', error ? 'error' : 'success')
          }}
          disabled={savingProfile}
          className="inline-flex items-center gap-2 rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-medium text-black"
        >
          {savingProfile ? <Spinner size="sm" /> : null}
          Save
        </button>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Plan</h2>
          <Badge variant="success">{currentPlan.replace('_', ' ')}</Badge>
        </div>

        <div className="space-y-2 text-sm text-[#666666]">
          <p>
            Active campaigns: {usage.active} / {limits[currentPlan].activeCampaigns}
          </p>
          <p>
            Total signups: {usage.signups} / {limits[currentPlan].signups}
          </p>
          <p>
            Reward tiers: {tierCount} / {limits[currentPlan].tiers}
          </p>
        </div>

        <a href="https://spotly.so/#pricing" className="inline-flex rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-medium text-black">
          Upgrade plan →
        </a>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
        <h2 className="text-lg font-medium">Security</h2>

        <form
          className="space-y-3"
          onSubmit={async (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault()

            if (!currentPassword) {
              show('Current password is required', 'error')
              return
            }

            if (newPassword.length < 8) {
              show('New password must be at least 8 characters', 'error')
              return
            }

            if (newPassword !== confirmPassword) {
              show('Passwords do not match', 'error')
              return
            }

            setSavingSecurity(true)
            const { error } = await supabase.auth.updateUser({ password: newPassword })
            setSavingSecurity(false)
            show(error ? error.message : 'Password updated', error ? 'error' : 'success')
            if (!error) {
              setCurrentPassword('')
              setNewPassword('')
              setConfirmPassword('')
            }
          }}
        >
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            placeholder="Current password"
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="New password"
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm new password"
            className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
          />

          <button
            type="submit"
            disabled={savingSecurity}
            className="inline-flex items-center gap-2 rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-medium text-black"
          >
            {savingSecurity ? <Spinner size="sm" /> : null}
            Update password
          </button>
        </form>
      </section>
    </div>
  )
}
