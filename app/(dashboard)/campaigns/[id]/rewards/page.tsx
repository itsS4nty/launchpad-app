'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import type { RewardTier } from '@/lib/types'
import { getRewardTiers, updateRewardTier, createRewardTier } from '@/lib/api'
import { RewardTierRow } from '@/components/dashboard/reward-tier-row'
import { useToast } from '@/components/ui/toast'
import { Spinner } from '@/components/ui/spinner'

export default function RewardsPage() {
  const params = useParams()
  const toast = useToast()
  const campaignId = params.id as string

  const [tiers, setTiers] = useState<RewardTier[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewPosition, setPreviewPosition] = useState(1)

  useEffect(() => {
    async function load() {
      try {
        const data = await getRewardTiers(campaignId)
        setTiers(data)
      } catch (err) {
        console.error('Failed to load tiers', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [campaignId])

  function handleChange(index: number, updated: RewardTier) {
    setTiers((prev) => prev.map((t, i) => (i === index ? updated : t)))
  }

  function handleDelete(index: number) {
    setTiers((prev) => prev.filter((_, i) => i !== index))
  }

  function handleMoveUp(index: number) {
    if (index === 0) return
    setTiers((prev) => {
      const next = [...prev]
      ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
      return next.map((t, i) => ({ ...t, sortOrder: i }))
    })
  }

  function handleMoveDown(index: number) {
    if (index >= tiers.length - 1) return
    setTiers((prev) => {
      const next = [...prev]
      ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
      return next.map((t, i) => ({ ...t, sortOrder: i }))
    })
  }

  function addTier() {
    const last = tiers[tiers.length - 1]
    const from = last ? last.positionTo + 1 : 1
    const newTier: RewardTier = {
      id: `new_tier_${Date.now()}`,
      campaignId,
      positionFrom: from,
      positionTo: from + 9,
      rewardType: 'discount',
      rewardDesc: '',
      couponCode: null,
      sortOrder: tiers.length,
    }
    setTiers((prev) => [...prev, newTier])
  }

  async function handleSave() {
    setSaving(true)
    try {
      for (const tier of tiers) {
        if (tier.id.startsWith('new_tier_')) {
          await createRewardTier(campaignId, tier)
        } else {
          await updateRewardTier(campaignId, tier.id, tier)
        }
      }
      toast.show('Reward tiers saved!', 'success')
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : 'Failed to save tiers',
        'error',
      )
    } finally {
      setSaving(false)
    }
  }

  const getTierStatus = useCallback(
    (tier: RewardTier) => {
      if (previewPosition >= tier.positionFrom && previewPosition <= tier.positionTo) {
        return 'earned'
      }
      // Check if one referral away (simplified)
      if (previewPosition <= tier.positionTo + 10) {
        return 'almost'
      }
      return 'locked'
    },
    [previewPosition],
  )

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-7 w-40 animate-pulse rounded bg-[#222222]" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-[#111111]" />
        ))}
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
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-[#F5F5F5]">Reward tiers</h1>
        <button
          onClick={addTier}
          className="rounded-full bg-[#E8FF59] px-5 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90"
        >
          Add tier
        </button>
      </div>

      <p className="mt-2 text-sm text-[#666666]">
        Rewards are delivered automatically at launch based on each user&apos;s
        final position.
      </p>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* Left: tier list */}
        <div className="flex-1 space-y-3 lg:w-[60%]">
          {tiers.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#222222] bg-[#111111] p-12 text-center">
              <p className="text-sm text-[#666666]">No reward tiers yet</p>
              <button
                onClick={addTier}
                className="mt-3 text-xs text-[#E8FF59] transition-opacity hover:opacity-80"
              >
                + Add your first tier
              </button>
            </div>
          ) : (
            tiers.map((tier, index) => (
              <RewardTierRow
                key={tier.id}
                tier={tier}
                onChange={(updated) => handleChange(index, updated)}
                onDelete={() => handleDelete(index)}
                onMoveUp={() => handleMoveUp(index)}
                onMoveDown={() => handleMoveDown(index)}
                isFirst={index === 0}
                isLast={index === tiers.length - 1}
              />
            ))
          )}

          {tiers.length > 0 && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 rounded-full bg-[#E8FF59] px-6 py-3 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving && <Spinner size="sm" className="text-black" />}
              Save changes
            </button>
          )}
        </div>

        {/* Right: preview */}
        <div className="lg:w-[40%]">
          <div className="sticky top-6 rounded-2xl border border-[#222222] bg-[#111111] p-5">
            <p className="text-xs text-[#666666]">
              Preview — how users see their rewards
            </p>

            {/* Slider */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-[#666666]">
                <span>#1</span>
                <span>#500</span>
              </div>
              <input
                type="range"
                min={1}
                max={500}
                value={previewPosition}
                onChange={(e) => setPreviewPosition(parseInt(e.target.value))}
                className="mt-1 w-full accent-[#E8FF59]"
              />
              <p className="mt-1 text-center font-mono text-lg text-[#F5F5F5]">
                Position #{previewPosition}
              </p>
            </div>

            {/* Tier banners */}
            <div className="mt-4 space-y-2">
              {tiers.map((tier) => {
                const status = getTierStatus(tier)
                return (
                  <div
                    key={tier.id}
                    className={`rounded-xl border px-4 py-3 text-xs ${
                      status === 'earned'
                        ? 'border-[#2A3A10] bg-[#1A220B] text-[#E8FF59]'
                        : status === 'almost'
                          ? 'border-[#3A2A0A] bg-[#231A0A] text-[#D9A441]'
                          : 'border-[#222222] bg-[#161616] text-[#666666]'
                    }`}
                  >
                    {status === 'earned' && '✓ '}
                    {status === 'almost' && '→ '}
                    #{tier.positionFrom}
                    {tier.positionFrom !== tier.positionTo &&
                      `–${tier.positionTo}`}
                    : {tier.rewardDesc || '(no description)'}
                    {status === 'earned' && ' — earned'}
                    {status === 'locked' && ' — locked'}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
