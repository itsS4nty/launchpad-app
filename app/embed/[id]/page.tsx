'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import type { Campaign, RewardTier, WaitlistPositionResponse } from '@/lib/types'
import { getCampaign, getRewardTiers, getPosition } from '@/lib/api'
import { EmbedWidget } from '@/components/embed/embed-widget'

export default function EmbedPage() {
  const params = useParams()
  const id = params.id as string

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [rewards, setRewards] = useState<RewardTier[]>([])
  const [positionData, setPositionData] = useState<WaitlistPositionResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [camp, rews] = await Promise.all([
          getCampaign(id),
          getRewardTiers(id),
        ])

        setCampaign(camp)
        setRewards(rews)

        // Check for existing signup
        const savedEmail = localStorage.getItem(`spotly_email_${camp.slug}`)
        if (savedEmail) {
          try {
            const pos = await getPosition(camp.slug, savedEmail)
            setPositionData(pos)
          } catch {
            localStorage.removeItem(`spotly_email_${camp.slug}`)
          }
        }
      } catch (err) {
        console.error('Failed to load embed', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) {
    return (
      <div className="p-5">
        <div className="space-y-3">
          <div className="h-4 w-24 animate-pulse rounded bg-[#222222]" />
          <div className="h-10 animate-pulse rounded-xl bg-[#111111]" />
          <div className="h-10 animate-pulse rounded-full bg-[#222222]" />
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-xs text-[#666666]">Widget not found</p>
      </div>
    )
  }

  return (
    <EmbedWidget
      campaign={campaign}
      rewards={rewards}
      slug={campaign.slug}
      positionData={positionData}
    />
  )
}
