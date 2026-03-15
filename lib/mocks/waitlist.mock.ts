import type { WaitlistJoinInput, WaitlistJoinResponse, WaitlistPositionResponse } from '../types'
import { findNextTier, refsNeededForTier } from '../utils'
import { mockCampaigns } from './campaigns.mock'
import { delay } from './delay'
import { mockRewards } from './rewards.mock'
import { mockSignups } from './signups.mock'

export const mockWaitlist = {
  join: async (slug: string, data: WaitlistJoinInput): Promise<WaitlistJoinResponse> => {
    await delay()
    const campaign = await mockCampaigns.getById(slug)
    const signup = await mockSignups.create(campaign.id, data, campaign.referralJumpSize)
    const rewards = await mockRewards.getAll(campaign.id)

    return {
      signup,
      campaign,
      rewards,
    }
  },

  getPosition: async (slug: string, email: string): Promise<WaitlistPositionResponse> => {
    await delay()
    const campaign = await mockCampaigns.getById(slug)
    const rewards = await mockRewards.getAll(campaign.id)
    const signup = await mockSignups.getByEmail(campaign.id, email)

    if (!signup) {
      throw new Error('Signup not found for this email')
    }

    const nextTier = findNextTier(signup.effectivePosition, rewards)
    const refsNeeded = nextTier ? refsNeededForTier(signup, nextTier, campaign.referralJumpSize) : 0

    return {
      signup,
      campaign,
      rewards,
      nextTier,
      refsNeeded,
    }
  },
}
