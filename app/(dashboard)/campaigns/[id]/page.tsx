'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import type { Campaign, DashboardStats, Signup } from '@/lib/types'
import { getCampaign, getCampaignStats, getSignups, updateCampaign } from '@/lib/api'
import { StatusBadge } from '@/components/ui/badge'
import { StatsCard, StatsCardSkeleton } from '@/components/dashboard/stats-card'
import { SignupsTable, SignupsTableSkeleton } from '@/components/dashboard/signups-table'
import { LaunchModal } from '@/components/dashboard/launch-modal'
import { useToast } from '@/components/ui/toast'

type Tab = 'signups' | 'rewards' | 'settings'

export default function CampaignDetailPage() {
  const params = useParams()
  const router = useRouter()
  const toast = useToast()
  const id = params.id as string

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [signups, setSignups] = useState<Signup[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('signups')
  const [showLaunch, setShowLaunch] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const [c, s, sigs] = await Promise.all([
          getCampaign(id),
          getCampaignStats(id),
          getSignups(id),
        ])
        setCampaign(c)
        setStats(s)
        setSignups(sigs)
      } catch (err) {
        console.error('Failed to load campaign', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  async function handleLaunch() {
    if (!campaign) return
    await updateCampaign(id, { status: 'launched', launchedAt: new Date().toISOString() })
    setCampaign({ ...campaign, status: 'launched', launchedAt: new Date().toISOString() })
    setShowLaunch(false)
    toast.show('Campaign launched!', 'success')
  }

  function handleTabClick(tab: Tab) {
    if (tab === 'rewards') {
      router.push(`/campaigns/${id}/rewards`)
      return
    }
    if (tab === 'settings') {
      router.push(`/campaigns/${id}/settings`)
      return
    }
    setActiveTab(tab)
  }

  const tabs: { value: Tab; label: string }[] = [
    { value: 'signups', label: 'Signups' },
    { value: 'rewards', label: 'Rewards' },
    { value: 'settings', label: 'Settings' },
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-7 w-40 animate-pulse rounded bg-[#222222]" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-[#222222]" />
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatsCardSkeleton key={i} />
          ))}
        </div>
        <SignupsTableSkeleton />
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-[#666666]">Campaign not found</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl text-[#F5F5F5]">
            {campaign.name}
          </h1>
          <StatusBadge status={campaign.status} />
        </div>
        <div className="flex gap-2">
          <Link
            href={`/campaigns/${id}/settings`}
            className="rounded-full border border-[#222222] px-4 py-2 text-sm text-[#999999] transition-colors hover:border-[#333333] hover:text-[#F5F5F5]"
          >
            Settings
          </Link>
          {campaign.status === 'active' && (
            <button
              onClick={() => setShowLaunch(true)}
              className="rounded-full bg-[#E8FF59] px-5 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90"
            >
              Launch →
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 border-b border-[#1A1A1A]">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleTabClick(tab.value)}
            className={`relative px-4 py-2.5 text-sm transition-colors ${
              activeTab === tab.value
                ? 'text-[#F5F5F5]'
                : 'text-[#666666] hover:text-[#999999]'
            }`}
          >
            {tab.label}
            {activeTab === tab.value && (
              <motion.div
                layoutId="campaign-tab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E8FF59]"
              />
            )}
          </button>
        ))}
      </div>

      {/* Signups tab content */}
      {activeTab === 'signups' && (
        <div className="mt-6 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatsCard
              label="Total"
              value={stats?.totalSignups ?? 0}
            />
            <StatsCard
              label="Today"
              value={stats?.signupsToday ?? 0}
              deltaPositive
            />
            <StatsCard
              label="Referral rate"
              value={`${stats?.referralRate ?? 0}%`}
            />
            <StatsCard
              label="Top referrer"
              value={stats?.topReferrer?.email ?? '—'}
              delta={
                stats?.topReferrer
                  ? `${stats.topReferrer.referralCount} referrals`
                  : undefined
              }
            />
          </div>

          {/* Table */}
          <SignupsTable
            signups={signups}
            campaignJumpSize={campaign.referralJumpSize}
            campaignSlug={campaign.slug}
          />
        </div>
      )}

      {/* Launch modal */}
      <LaunchModal
        open={showLaunch}
        onClose={() => setShowLaunch(false)}
        campaignName={campaign.name}
        onConfirm={handleLaunch}
      />
    </motion.div>
  )
}
