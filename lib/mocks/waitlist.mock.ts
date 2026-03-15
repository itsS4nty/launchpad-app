// ── Spotly — mock waitlist ──────────────────────────────────────────

import type { WaitlistJoinResponse, WaitlistPositionResponse, Signup } from '@/lib/types'
import { delay, randomCode } from '@/lib/utils'
import { mockCampaigns } from './campaigns.mock'
import { mockRewards } from './rewards.mock'
import { mockSignups } from './signups.mock'

export const mockWaitlist = {
  join: async (
    slug: string,
    data: { email: string; name?: string; refCode?: string },
  ): Promise<WaitlistJoinResponse> => {
    await delay()
    const campaign = await mockCampaigns.getBySlug(slug)
    const rewards = await mockRewards.getAll(campaign.id)

    const signups = mockSignups.getRaw().filter((s) => s.campaignId === campaign.id)
    const joinOrder = signups.length + 1

    const newSignup: Signup = {
      id: `signup_${Date.now()}`,
      campaignId: campaign.id,
      email: data.email,
      name: data.name ?? null,
      joinOrder,
      referralCount: 0,
      effectivePosition: joinOrder,
      refCode: randomCode(),
      referredBy: data.refCode ?? null,
      joinedAt: new Date().toISOString(),
    }

    mockSignups.add(newSignup)

    return {
      signup: { ...newSignup },
      campaign: { ...campaign },
      rewards: rewards.map((r) => ({ ...r })),
    }
  },

  getPosition: async (
    slug: string,
    email: string,
  ): Promise<WaitlistPositionResponse> => {
    await delay()
    const campaign = await mockCampaigns.getBySlug(slug)
    const rewards = await mockRewards.getAll(campaign.id)
    const signup = await mockSignups.getByEmail(campaign.id, email)

    if (!signup) throw new Error('Signup not found')

    // Find next tier the user hasn't earned yet
    const sortedTiers = [...rewards].sort((a, b) => a.positionFrom - b.positionFrom)
    const currentPos = signup.effectivePosition
    const nextTier = sortedTiers.find((t) => currentPos > t.positionTo) ?? null

    // Calculate referrals needed to reach next tier
    const refsNeeded = nextTier
      ? Math.max(
          0,
          Math.ceil(
            (currentPos - nextTier.positionTo) / campaign.referralJumpSize,
          ),
        )
      : 0

    return {
      signup: { ...signup },
      campaign: { ...campaign },
      rewards: rewards.map((r) => ({ ...r })),
      nextTier,
      refsNeeded,
    }
  },
}
