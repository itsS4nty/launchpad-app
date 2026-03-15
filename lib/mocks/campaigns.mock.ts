// ── Spotly — mock campaigns ────────────────────────────────────────

import type { Campaign, CreateCampaignInput } from '@/lib/types'
import { delay } from '@/lib/utils'

const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp_1',
    slug: 'pulseboard',
    name: 'Pulseboard',
    description: 'Real-time analytics for indie hackers',
    status: 'active',
    totalSignups: 847,
    referralJumpSize: 10,
    createdAt: '2025-01-10T10:00:00Z',
    launchedAt: null,
    brandColor: '#E8FF59',
    logoUrl: null,
    plan: 'launch',
  },
  {
    id: 'camp_2',
    slug: 'formcraft',
    name: 'FormCraft',
    description: 'AI-powered forms that adapt to answers',
    status: 'draft',
    totalSignups: 0,
    referralJumpSize: 5,
    createdAt: '2025-01-14T14:00:00Z',
    launchedAt: null,
    brandColor: '#7C3AED',
    logoUrl: null,
    plan: 'starter',
  },
]

export const mockCampaigns = {
  getAll: async (): Promise<Campaign[]> => {
    await delay()
    return [...MOCK_CAMPAIGNS]
  },

  getById: async (id: string): Promise<Campaign> => {
    await delay()
    const found = MOCK_CAMPAIGNS.find((c) => c.id === id)
    if (!found) throw new Error(`Campaign ${id} not found`)
    return { ...found }
  },

  getBySlug: async (slug: string): Promise<Campaign> => {
    await delay()
    const found = MOCK_CAMPAIGNS.find((c) => c.slug === slug)
    if (!found) throw new Error(`Campaign with slug "${slug}" not found`)
    return { ...found }
  },

  create: async (data: CreateCampaignInput): Promise<Campaign> => {
    await delay()
    const newCampaign: Campaign = {
      id: `camp_${Date.now()}`,
      slug: data.slug,
      name: data.name,
      description: data.description,
      status: 'draft',
      totalSignups: 0,
      referralJumpSize: data.referralJumpSize,
      createdAt: new Date().toISOString(),
      launchedAt: null,
      brandColor: data.brandColor,
      logoUrl: null,
      plan: 'starter',
    }
    MOCK_CAMPAIGNS.push(newCampaign)
    return { ...newCampaign }
  },

  update: async (id: string, data: Partial<Campaign>): Promise<Campaign> => {
    await delay()
    const index = MOCK_CAMPAIGNS.findIndex((c) => c.id === id)
    if (index === -1) throw new Error(`Campaign ${id} not found`)
    MOCK_CAMPAIGNS[index] = { ...MOCK_CAMPAIGNS[index], ...data }
    return { ...MOCK_CAMPAIGNS[index] }
  },

  delete: async (id: string): Promise<void> => {
    await delay()
    const index = MOCK_CAMPAIGNS.findIndex((c) => c.id === id)
    if (index !== -1) MOCK_CAMPAIGNS.splice(index, 1)
  },
}
