import type { RewardTier } from '@/lib/types'

type RewardBannersProps = {
  position: number
  rewards: RewardTier[]
  nextTier: RewardTier | null
  refsNeeded: number
  compact?: boolean
  limit?: number
}

export function RewardBanners({ position, rewards, nextTier, refsNeeded, compact = false, limit }: RewardBannersProps) {
  const rows = limit ? rewards.slice(0, limit) : rewards

  return (
    <div className="space-y-2">
      {rows.map((tier) => {
        const earned = position >= tier.positionFrom && position <= tier.positionTo
        const oneAway = !earned && Math.abs(position - tier.positionTo) <= 1

        const classes = earned
          ? 'border-[#2C3A14] bg-[#1A220B] text-[#E8FF59]'
          : oneAway
            ? 'border-[#3A2C16] bg-[#231A0A] text-[#D9A441]'
            : 'border-[#222222] bg-[#161616] text-[#666666]'

        return (
          <div key={tier.id} className={`rounded-xl border px-3 py-2 text-sm ${classes}`}>
            {earned
              ? `✓ ${tier.rewardDesc} — earned`
              : oneAway
                ? `→ 1 shares: ${tier.rewardDesc}`
                : `${tier.rewardDesc} — locked`}
          </div>
        )
      })}

      {!compact && nextTier ? (
        <div className="mt-3 rounded-xl border border-[#222222] bg-[#0F0F0F] p-3 text-xs text-[#666666]">
          {refsNeeded} referrals to unlock {nextTier.rewardDesc}
        </div>
      ) : null}
    </div>
  )
}
