'use client'

import type { Campaign, RewardTier } from '@/lib/types'

interface RewardBannersProps {
  rewards: RewardTier[]
  position: number
  campaign: Campaign
  refsNeeded: number
  nextTier: RewardTier | null
  compact?: boolean
}

export function RewardBanners({
  rewards,
  position,
  campaign,
  refsNeeded,
  nextTier,
  compact = false,
}: RewardBannersProps) {
  const tiersToShow = compact ? rewards.slice(0, 2) : rewards

  function getStatus(tier: RewardTier): 'earned' | 'almost' | 'locked' {
    if (position >= tier.positionFrom && position <= tier.positionTo) {
      return 'earned'
    }
    // "Almost" = within one referral jump of entering the tier
    if (position > tier.positionTo && position <= tier.positionTo + campaign.referralJumpSize) {
      return 'almost'
    }
    return 'locked'
  }

  return (
    <div className="space-y-2">
      {tiersToShow.map((tier) => {
        const status = getStatus(tier)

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
            {status === 'earned' && `✓ ${tier.rewardDesc} — earned`}
            {status === 'almost' &&
              `→ ${nextTier?.id === tier.id ? refsNeeded : 1} share${(nextTier?.id === tier.id ? refsNeeded : 1) !== 1 ? 's' : ''}: ${tier.rewardDesc}`}
            {status === 'locked' && `${tier.rewardDesc} — locked`}
          </div>
        )
      })}
    </div>
  )
}
