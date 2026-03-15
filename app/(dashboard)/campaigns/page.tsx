'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import type { Campaign } from '@/lib/types'
import { getCampaigns } from '@/lib/api'
import { CampaignCard, CampaignCardSkeleton } from '@/components/dashboard/campaign-card'

type FilterTab = 'all' | 'active' | 'draft' | 'launched'

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterTab>('all')

  useEffect(() => {
    async function load() {
      try {
        const data = await getCampaigns()
        setCampaigns(data)
      } catch (err) {
        console.error('Failed to load campaigns', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered =
    filter === 'all'
      ? campaigns
      : campaigns.filter((c) => c.status === filter)

  const tabs: { value: FilterTab; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'draft', label: 'Draft' },
    { value: 'launched', label: 'Launched' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-[#F5F5F5]">Campaigns</h1>
        <Link
          href="/campaigns/new"
          className="rounded-full bg-[#E8FF59] px-5 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
        >
          New campaign →
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="mt-6 flex gap-1 rounded-xl bg-[#111111] p-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`rounded-lg px-4 py-2 text-sm transition-colors ${
              filter === tab.value
                ? 'bg-[#1A1A1A] text-[#F5F5F5]'
                : 'text-[#666666] hover:text-[#999999]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <CampaignCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#222222] bg-[#111111] p-12 text-center">
          <p className="text-sm text-[#666666]">
            {filter === 'all'
              ? 'No campaigns yet'
              : `No ${filter} campaigns`}
          </p>
          {filter === 'all' && (
            <Link
              href="/campaigns/new"
              className="mt-4 rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
            >
              Create your first campaign →
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((campaign, i) => (
            <CampaignCard key={campaign.id} campaign={campaign} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  )
}
