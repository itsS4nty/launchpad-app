// ── Spotly — API layer (mock / real toggle) ────────────────────────

import { USE_MOCK } from '@/lib/config'
import { client } from '@/lib/client'
import {
  mockCampaigns,
  mockSignups,
  mockRewards,
  mockStats,
  mockWaitlist,
} from '@/lib/mocks'
import type {
  Campaign,
  CreateCampaignInput,
  DashboardStats,
  RewardTier,
  Signup,
  WaitlistJoinResponse,
  WaitlistPositionResponse,
} from '@/lib/types'

// ── Campaigns ──────────────────────────────────────────────────────

export async function getCampaigns(): Promise<Campaign[]> {
  if (USE_MOCK) return mockCampaigns.getAll()
  const { data, error } = await client.get<Campaign[]>('/campaigns')
  if (error) throw new Error(error)
  return data!
}

export async function getCampaign(id: string): Promise<Campaign> {
  if (USE_MOCK) return mockCampaigns.getById(id)
  const { data, error } = await client.get<Campaign>(`/campaigns/${id}`)
  if (error) throw new Error(error)
  return data!
}

export async function getCampaignBySlug(slug: string): Promise<Campaign> {
  if (USE_MOCK) return mockCampaigns.getBySlug(slug)
  const { data, error } = await client.get<Campaign>(`/campaigns/by-slug/${slug}`)
  if (error) throw new Error(error)
  return data!
}

export async function createCampaign(
  input: CreateCampaignInput,
): Promise<Campaign> {
  if (USE_MOCK) return mockCampaigns.create(input)
  const { data, error } = await client.post<Campaign>('/campaigns', input)
  if (error) throw new Error(error)
  return data!
}

export async function updateCampaign(
  id: string,
  input: Partial<Campaign>,
): Promise<Campaign> {
  if (USE_MOCK) return mockCampaigns.update(id, input)
  const { data, error } = await client.patch<Campaign>(`/campaigns/${id}`, input)
  if (error) throw new Error(error)
  return data!
}

export async function deleteCampaign(id: string): Promise<void> {
  if (USE_MOCK) return mockCampaigns.delete(id)
  const { error } = await client.delete(`/campaigns/${id}`)
  if (error) throw new Error(error)
}

// ── Signups ────────────────────────────────────────────────────────

export async function getSignups(campaignId: string): Promise<Signup[]> {
  if (USE_MOCK) return mockSignups.getAll(campaignId)
  const { data, error } = await client.get<Signup[]>(
    `/campaigns/${campaignId}/signups`,
  )
  if (error) throw new Error(error)
  return data!
}

// ── Stats ──────────────────────────────────────────────────────────

export async function getCampaignStats(
  campaignId: string,
): Promise<DashboardStats> {
  if (USE_MOCK) return mockStats.get(campaignId)
  const { data, error } = await client.get<DashboardStats>(
    `/campaigns/${campaignId}/stats`,
  )
  if (error) throw new Error(error)
  return data!
}

// ── Reward Tiers ───────────────────────────────────────────────────

export async function getRewardTiers(
  campaignId: string,
): Promise<RewardTier[]> {
  if (USE_MOCK) return mockRewards.getAll(campaignId)
  const { data, error } = await client.get<RewardTier[]>(
    `/campaigns/${campaignId}/rewards`,
  )
  if (error) throw new Error(error)
  return data!
}

export async function createRewardTier(
  campaignId: string,
  tier: Omit<RewardTier, 'id'>,
): Promise<RewardTier> {
  if (USE_MOCK) return mockRewards.create(campaignId, tier)
  const { data, error } = await client.post<RewardTier>(
    `/campaigns/${campaignId}/rewards`,
    tier,
  )
  if (error) throw new Error(error)
  return data!
}

export async function updateRewardTier(
  campaignId: string,
  tierId: string,
  tier: Partial<RewardTier>,
): Promise<RewardTier> {
  if (USE_MOCK) return mockRewards.update(campaignId, tierId, tier)
  const { data, error } = await client.patch<RewardTier>(
    `/campaigns/${campaignId}/rewards/${tierId}`,
    tier,
  )
  if (error) throw new Error(error)
  return data!
}

export async function deleteRewardTier(
  campaignId: string,
  tierId: string,
): Promise<void> {
  if (USE_MOCK) return mockRewards.delete(campaignId, tierId)
  const { error } = await client.delete(
    `/campaigns/${campaignId}/rewards/${tierId}`,
  )
  if (error) throw new Error(error)
}

// ── Waitlist (public) ──────────────────────────────────────────────

export async function joinWaitlist(
  slug: string,
  data: { email: string; name?: string; refCode?: string },
): Promise<WaitlistJoinResponse> {
  if (USE_MOCK) return mockWaitlist.join(slug, data)
  const { data: res, error } = await client.post<WaitlistJoinResponse>(
    `/w/${slug}/signup`,
    data,
  )
  if (error) throw new Error(error)
  return res!
}

export async function getPosition(
  slug: string,
  email: string,
): Promise<WaitlistPositionResponse> {
  if (USE_MOCK) return mockWaitlist.getPosition(slug, email)
  const { data, error } = await client.get<WaitlistPositionResponse>(
    `/w/${slug}/position/${encodeURIComponent(email)}`,
  )
  if (error) throw new Error(error)
  return data!
}
