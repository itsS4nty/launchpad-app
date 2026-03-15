'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import type { Campaign, DashboardStats } from '@/lib/types'
import { getCampaigns, getCampaignStats } from '@/lib/api'
import { StatsCard, StatsCardSkeleton } from '@/components/dashboard/stats-card'
import { CampaignCard, CampaignCardSkeleton } from '@/components/dashboard/campaign-card'

export default function DashboardPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [camps, s] = await Promise.all([
          getCampaigns(),
          getCampaignStats('camp_1'),
        ])
        setCampaigns(camps)
        setStats(s)
      } catch (err) {
        console.error('Failed to load dashboard', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const activeCampaigns = campaigns.filter((c) => c.status === 'active').length
  const topCampaign = campaigns.length > 0
    ? [...campaigns].sort((a, b) => b.totalSignups - a.totalSignups)[0]
    : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h1 className="font-display text-2xl text-[#F5F5F5]">Overview</h1>

      {/* Stats grid */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <StatsCardSkeleton key={i} />)
        ) : (
          <>
            <StatsCard
              label="Total signups"
              value={stats?.totalSignups ?? 0}
              delta={`+${stats?.signupsToday ?? 0} today`}
              deltaPositive
            />
            <StatsCard
              label="Active campaigns"
              value={activeCampaigns}
            />
            <StatsCard
              label="Avg referral rate"
              value={`${stats?.referralRate ?? 0}%`}
            />
            <StatsCard
              label="Top campaign"
              value={topCampaign ? topCampaign.name : '—'}
              delta={topCampaign ? `${topCampaign.totalSignups} signups` : undefined}
            />
          </>
        )}
      </div>

      {/* Campaigns section */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-[#F5F5F5]">Your campaigns</h2>
          {campaigns.length > 3 && (
            <Link
              href="/campaigns"
              className="text-sm text-[#E8FF59] transition-opacity hover:opacity-80"
            >
              View all campaigns →
            </Link>
          )}
        </div>

        {loading ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <CampaignCardSkeleton key={i} />
            ))}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-[#222222] bg-[#111111] p-12 text-center">
            <p className="text-sm text-[#666666]">No campaigns yet</p>
            <Link
              href="/campaigns/new"
              className="mt-4 rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
            >
              Create your first campaign →
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.slice(0, 3).map((campaign, i) => (
              <CampaignCard key={campaign.id} campaign={campaign} index={i} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
