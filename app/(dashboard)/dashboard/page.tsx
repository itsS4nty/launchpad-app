'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { CampaignCard } from '@/components/dashboard/campaign-card'
import { StatsCard } from '@/components/dashboard/stats-card'
import { getCampaigns, getCampaignStats } from '@/lib/api'
import type { Campaign, DashboardStats } from '@/lib/types'

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [stats, setStats] = useState<Record<string, DashboardStats>>({})

  useEffect(() => {
    const load = async () => {
      const data = await getCampaigns()
      setCampaigns(data)
      const entries = await Promise.all(
        data.map(async (campaign) => [campaign.id, await getCampaignStats(campaign.id)] as const),
      )
      setStats(Object.fromEntries(entries))
      setLoading(false)
    }

    void load()
  }, [])

  const summary = useMemo(() => {
    const totalSignups = campaigns.reduce((acc, campaign) => acc + campaign.totalSignups, 0)
    const activeCampaigns = campaigns.filter((campaign) => campaign.status === 'active').length
    const referralRateValues = Object.values(stats).map((item) => item.referralRate)
    const avgReferralRate = referralRateValues.length
      ? Math.round(referralRateValues.reduce((acc, value) => acc + value, 0) / referralRateValues.length)
      : 0
    const topCampaign = [...campaigns].sort((left, right) => right.totalSignups - left.totalSignups)[0]

    return {
      totalSignups,
      activeCampaigns,
      avgReferralRate,
      topCampaign,
    }
  }, [campaigns, stats])

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">Overview</h1>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-[#111111]" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-[#111111]" />
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <h1 className="text-3xl font-semibold">Overview</h1>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatsCard label="Total signups" value={summary.totalSignups.toLocaleString()} />
        <StatsCard label="Active campaigns" value={summary.activeCampaigns} />
        <StatsCard label="Avg referral rate" value={`${summary.avgReferralRate}%`} />
        <StatsCard
          label="Top campaign"
          value={summary.topCampaign ? summary.topCampaign.name : '—'}
          delta={summary.topCampaign ? `${summary.topCampaign.totalSignups} signups` : undefined}
        />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-medium">Your campaigns</h2>
          {campaigns.length > 3 ? (
            <Link href="/campaigns" className="text-sm text-[#E8FF59]">
              View all campaigns →
            </Link>
          ) : null}
        </div>

        {campaigns.length === 0 ? (
          <div className="rounded-2xl border border-[#222222] bg-[#111111] p-8 text-center">
            <p className="text-[#666666]">No campaigns yet</p>
            <Link
              href="/campaigns/new"
              className="mt-4 inline-flex rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-semibold text-[#0A0A0A] shadow-[0_0_0_1px_rgba(232,255,89,0.25)] hover:bg-[#DFF652]"
            >
              Create your first campaign →
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {campaigns.slice(0, 3).map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </section>
    </motion.div>
  )
}
