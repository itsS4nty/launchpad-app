import type { Campaign, RewardTier } from '@/lib/types'
import { RewardBanners } from './reward-banners'

type WaitlistWidgetProps = {
  campaign: Campaign
  rewards: RewardTier[]
  position: number
  compact?: boolean
}

export function WaitlistWidget({ campaign, rewards, position, compact = false }: WaitlistWidgetProps) {
  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5">
      <h3 className={`${compact ? 'text-base' : 'text-xl'} font-medium text-[#F5F5F5]`}>{campaign.name}</h3>
      <p className="mt-1 text-sm text-[#666666]">Preview — how users see their rewards</p>
      <div className="mt-4">
        <RewardBanners position={position} rewards={rewards} refsNeeded={1} nextTier={rewards[0] ?? null} compact={compact} />
      </div>
    </div>
  )
}
