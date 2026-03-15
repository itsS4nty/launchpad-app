import type { RewardTier } from '../types'
import { delay } from './delay'

const MOCK_REWARD_TIERS: RewardTier[] = [
  {
    id: 'tier_1',
    campaignId: 'camp_1',
    positionFrom: 1,
    positionTo: 1,
    rewardType: 'discount',
    rewardDesc: '30% off forever',
    couponCode: 'FOUNDING30',
    sortOrder: 0,
  },
  {
    id: 'tier_2',
    campaignId: 'camp_1',
    positionFrom: 2,
    positionTo: 10,
    rewardType: 'discount',
    rewardDesc: '20% off first year',
    couponCode: 'EARLY20',
    sortOrder: 1,
  },
  {
    id: 'tier_3',
    campaignId: 'camp_1',
    positionFrom: 11,
    positionTo: 50,
    rewardType: 'early_access',
    rewardDesc: 'Beta + founding badge',
    couponCode: null,
    sortOrder: 2,
  },
]

export const mockRewards = {
  getAll: async (campaignId: string): Promise<RewardTier[]> => {
    await delay()
    return MOCK_REWARD_TIERS.filter((tier) => tier.campaignId === campaignId)
      .sort((left, right) => left.sortOrder - right.sortOrder)
  },

  create: async (campaignId: string, data: Omit<RewardTier, 'id'>): Promise<RewardTier> => {
    await delay()
    const tier: RewardTier = {
      ...data,
      campaignId,
      id: `tier_${Date.now()}`,
    }
    MOCK_REWARD_TIERS.push(tier)
    return tier
  },

  update: async (campaignId: string, tierId: string, data: Partial<RewardTier>): Promise<RewardTier> => {
    await delay()
    const index = MOCK_REWARD_TIERS.findIndex((tier) => tier.id === tierId && tier.campaignId === campaignId)
    if (index === -1) {
      throw new Error(`Reward tier ${tierId} not found`)
    }

    MOCK_REWARD_TIERS[index] = { ...MOCK_REWARD_TIERS[index], ...data }
    return MOCK_REWARD_TIERS[index]
  },

  delete: async (campaignId: string, tierId: string): Promise<void> => {
    await delay()
    const index = MOCK_REWARD_TIERS.findIndex((tier) => tier.id === tierId && tier.campaignId === campaignId)
    if (index !== -1) {
      MOCK_REWARD_TIERS.splice(index, 1)
    }
  },
}
