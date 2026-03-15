'use client'

import { useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { RewardTierRow } from '@/components/dashboard/reward-tier-row'
import { RewardBanners } from '../../../../../components/waitlist/reward-banners'
import { useToast } from '@/components/ui/toast'
import { getCampaign, getRewardTiers, updateRewardTier } from '@/lib/api'
import type { Campaign, RewardTier } from '@/lib/types'

export default function RewardsPage() {
  const params = useParams<{ id: string }>()
  const { show } = useToast()

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [tiers, setTiers] = useState<RewardTier[]>([])
  const [position, setPosition] = useState(25)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      const [campaignData, rewardsData] = await Promise.all([getCampaign(params.id), getRewardTiers(params.id)])
      setCampaign(campaignData)
      setTiers(rewardsData)
    }

    void load()
  }, [params.id])

  const sorted = useMemo(() => [...tiers].sort((left, right) => left.sortOrder - right.sortOrder), [tiers])

  if (!campaign) {
    return <div className="h-56 animate-pulse rounded-2xl bg-[#111111]" />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Reward tiers</h1>
        <button
          className="rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-medium text-black"
          onClick={() =>
            setTiers((current) => [
              ...current,
              {
                id: `temp_${Date.now()}`,
                campaignId: campaign.id,
                positionFrom: 1,
                positionTo: 1,
                rewardType: 'custom',
                rewardDesc: 'Custom reward',
                couponCode: null,
                sortOrder: current.length,
              },
            ])
          }
        >
          Add tier
        </button>
      </div>

      <p className="text-sm text-[#666666]">
        Rewards are delivered automatically at launch based on each user&apos;s final position.
      </p>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          {sorted.map((tier, index) => (
            <RewardTierRow
              key={tier.id}
              tier={tier}
              isFirst={index === 0}
              isLast={index === sorted.length - 1}
              onDelete={() => setTiers((current) => current.filter((item) => item.id !== tier.id))}
              onMoveUp={() => {
                if (index === 0) return
                setTiers((current) => {
                  const next = [...current].sort((left, right) => left.sortOrder - right.sortOrder)
                  const above = next[index - 1]
                  next[index - 1] = { ...next[index], sortOrder: above.sortOrder }
                  next[index] = { ...above, sortOrder: tier.sortOrder }
                  return next.map((item, idx) => ({ ...item, sortOrder: idx }))
                })
              }}
              onMoveDown={() => {
                if (index === sorted.length - 1) return
                setTiers((current) => {
                  const next = [...current].sort((left, right) => left.sortOrder - right.sortOrder)
                  const below = next[index + 1]
                  next[index + 1] = { ...next[index], sortOrder: below.sortOrder }
                  next[index] = { ...below, sortOrder: tier.sortOrder }
                  return next.map((item, idx) => ({ ...item, sortOrder: idx }))
                })
              }}
              onChange={(updated) => setTiers((current) => current.map((item) => (item.id === updated.id ? updated : item)))}
            />
          ))}
        </div>

        <div className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-5 lg:col-span-2">
          <h2 className="text-sm text-[#666666]">Preview — how users see their rewards</h2>
          <input
            type="range"
            min={1}
            max={500}
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            className="w-full"
          />
          <p className="text-sm text-[#666666]">Position #{position}</p>
          <RewardBanners position={position} rewards={sorted} refsNeeded={1} nextTier={sorted[0] ?? null} compact />
        </div>
      </div>

      <button
        onClick={async () => {
          setSaving(true)
          await Promise.all(
            sorted.map((tier, index) =>
              updateRewardTier(campaign.id, tier.id, {
                ...tier,
                sortOrder: index,
              }),
            ),
          )
          setSaving(false)
          show('Reward tiers saved', 'success')
        }}
        disabled={saving}
        className="rounded-full bg-[#E8FF59] px-5 py-2 text-sm font-medium text-black disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save'}
      </button>
    </div>
  )
}
