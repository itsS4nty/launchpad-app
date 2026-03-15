// ── Spotly — shared TypeScript interfaces ──────────────────────────────

export interface Campaign {
  id: string
  slug: string
  name: string
  description: string
  status: 'draft' | 'active' | 'launched' | 'closed'
  totalSignups: number
  referralJumpSize: number
  createdAt: string
  launchedAt: string | null
  brandColor: string
  logoUrl: string | null
  plan: 'starter' | 'launch' | 'pro' | 'founder_pass'
}

export interface Signup {
  id: string
  campaignId: string
  email: string
  name: string | null
  joinOrder: number
  referralCount: number
  effectivePosition: number
  refCode: string
  referredBy: string | null
  joinedAt: string
}

export interface RewardTier {
  id: string
  campaignId: string
  positionFrom: number
  positionTo: number
  rewardType: 'discount' | 'early_access' | 'feature' | 'custom'
  rewardDesc: string
  couponCode: string | null
  sortOrder: number
}

export interface DashboardStats {
  totalSignups: number
  signupsToday: number
  referralRate: number
  topReferrer: Signup | null
}

export interface WaitlistJoinResponse {
  signup: Signup
  campaign: Campaign
  rewards: RewardTier[]
}

export interface WaitlistPositionResponse {
  signup: Signup
  campaign: Campaign
  rewards: RewardTier[]
  nextTier: RewardTier | null
  refsNeeded: number
}

export type CreateCampaignInput = {
  name: string
  description: string
  slug: string
  referralJumpSize: number
  brandColor: string
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  headers?: Record<string, string>
}

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}
