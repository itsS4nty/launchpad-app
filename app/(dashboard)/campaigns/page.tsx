'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { CampaignCard } from '@/components/dashboard/campaign-card'
import { getCampaigns } from '@/lib/api'
import type { Campaign } from '@/lib/types'

const tabs = ['all', 'active', 'draft', 'launched'] as const

type Tab = (typeof tabs)[number]

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('all')

  useEffect(() => {
    const load = async () => {
      const data = await getCampaigns()
      setCampaigns(data)
      setLoading(false)
    }

    void load()
  }, [])

  const filtered = useMemo(() => {
    if (tab === 'all') {
      return campaigns
    }
    return campaigns.filter((campaign) => campaign.status === tab)
  }, [campaigns, tab])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Campaigns</h1>
        <Link
          href="/campaigns/new"
          className="rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-semibold text-[#0A0A0A]! shadow-[0_0_0_1px_rgba(232,255,89,0.25)] hover:bg-[#DFF652]"
        >
          New campaign →
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const active = item === tab
          return (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`rounded-full px-4 py-2 text-sm capitalize ${
                active ? 'bg-[#E8FF59] text-black' : 'bg-[#161616] text-[#666666]'
              }`}
            >
              {item}
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-52 animate-pulse rounded-2xl bg-[#111111]" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#222222] bg-[#111111] p-8 text-center text-[#666666]">
          No campaigns in this filter.
        </div>
      )}
    </div>
  )
}
