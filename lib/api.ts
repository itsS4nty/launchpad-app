import { client } from './client'
import { USE_MOCK } from './config'
import { mockCampaigns, mockRewards, mockSignups, mockStats, mockWaitlist } from './mocks'
import type {
  Campaign,
  CreateCampaignInput,
  DashboardStats,
  RewardTier,
  Signup,
  WaitlistJoinInput,
  WaitlistJoinResponse,
  WaitlistPositionResponse,
} from './types'

const READ_CACHE_TTL_MS = 15_000

type CacheEntry<T> = {
  value: T
  expiresAt: number
}

const readCache = new Map<string, CacheEntry<unknown>>()

function getFromCache<T>(key: string): T | null {
  const entry = readCache.get(key)
  if (!entry) {
    return null
  }

  if (entry.expiresAt < Date.now()) {
    readCache.delete(key)
    return null
  }

  return entry.value as T
}

function setInCache<T>(key: string, value: T): T {
  readCache.set(key, {
    value,
    expiresAt: Date.now() + READ_CACHE_TTL_MS,
  })
  return value
}

function invalidateCache(prefixes: string[]) {
  const keys = [...readCache.keys()]
  keys.forEach((key) => {
    if (prefixes.some((prefix) => key.startsWith(prefix))) {
      readCache.delete(key)
    }
  })
}

async function readWithCache<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = getFromCache<T>(key)
  if (cached !== null) {
    return cached
  }

  const value = await fetcher()
  return setInCache(key, value)
}

export async function getCampaigns(): Promise<Campaign[]> {
  return readWithCache('campaigns:all', async () => {
    if (USE_MOCK) {
      return mockCampaigns.getAll()
    }

    const { data, error } = await client.get<Campaign[]>('/campaigns')
    if (error) {
      throw new Error(error)
    }
    return data ?? []
  })
}

export async function getCampaign(id: string): Promise<Campaign> {
  return readWithCache(`campaign:${id}`, async () => {
    if (USE_MOCK) {
      return mockCampaigns.getById(id)
    }

    const { data, error } = await client.get<Campaign>(`/campaigns/${id}`)
    if (error || !data) {
      throw new Error(error ?? 'Campaign not found')
    }
    return data
  })
}

export async function createCampaign(data: CreateCampaignInput): Promise<Campaign> {
  const created = USE_MOCK
    ? await mockCampaigns.create(data)
    : await (async () => {
        const response = await client.post<Campaign>('/campaigns', data)
        if (response.error || !response.data) {
          throw new Error(response.error ?? 'Unable to create campaign')
        }
        return response.data
      })()

  invalidateCache(['campaigns:all'])
  return created
}

export async function updateCampaign(id: string, data: Partial<Campaign>): Promise<Campaign> {
  const updated = USE_MOCK
    ? await mockCampaigns.update(id, data)
    : await (async () => {
        const response = await client.patch<Campaign>(`/campaigns/${id}`, data)
        if (response.error || !response.data) {
          throw new Error(response.error ?? 'Unable to update campaign')
        }
        return response.data
      })()

  invalidateCache([`campaign:${id}`, 'campaigns:all', `stats:${id}`])
  return updated
}

export async function deleteCampaign(id: string): Promise<void> {
  if (USE_MOCK) {
    return mockCampaigns.delete(id)
  }

  const response = await client.delete<null>(`/campaigns/${id}`)
  if (response.error) {
    throw new Error(response.error)
  }

  invalidateCache([`campaign:${id}`, 'campaigns:all', `signups:${id}`, `stats:${id}`, `rewards:${id}`])
}

export async function getSignups(campaignId: string): Promise<Signup[]> {
  return readWithCache(`signups:${campaignId}`, async () => {
    if (USE_MOCK) {
      return mockSignups.getAll(campaignId)
    }

    const response = await client.get<Signup[]>(`/campaigns/${campaignId}/signups`)
    if (response.error) {
      throw new Error(response.error)
    }
    return response.data ?? []
  })
}

export async function getCampaignStats(campaignId: string): Promise<DashboardStats> {
  return readWithCache(`stats:${campaignId}`, async () => {
    if (USE_MOCK) {
      return mockStats.get(campaignId)
    }

    const response = await client.get<DashboardStats>(`/campaigns/${campaignId}/stats`)
    if (response.error || !response.data) {
      throw new Error(response.error ?? 'Unable to load campaign stats')
    }
    return response.data
  })
}

export async function getRewardTiers(campaignId: string): Promise<RewardTier[]> {
  return readWithCache(`rewards:${campaignId}`, async () => {
    if (USE_MOCK) {
      return mockRewards.getAll(campaignId)
    }

    const response = await client.get<RewardTier[]>(`/campaigns/${campaignId}/rewards`)
    if (response.error) {
      throw new Error(response.error)
    }
    return response.data ?? []
  })
}

export async function createRewardTier(campaignId: string, data: Omit<RewardTier, 'id'>): Promise<RewardTier> {
  const created = USE_MOCK
    ? await mockRewards.create(campaignId, data)
    : await (async () => {
        const response = await client.post<RewardTier>(`/campaigns/${campaignId}/rewards`, data)
        if (response.error || !response.data) {
          throw new Error(response.error ?? 'Unable to create reward tier')
        }
        return response.data
      })()

  invalidateCache([`rewards:${campaignId}`])
  return created
}

export async function updateRewardTier(
  campaignId: string,
  tierId: string,
  data: Partial<RewardTier>,
): Promise<RewardTier> {
  const updated = USE_MOCK
    ? await mockRewards.update(campaignId, tierId, data)
    : await (async () => {
        const response = await client.patch<RewardTier>(`/campaigns/${campaignId}/rewards/${tierId}`, data)
        if (response.error || !response.data) {
          throw new Error(response.error ?? 'Unable to update reward tier')
        }
        return response.data
      })()

  invalidateCache([`rewards:${campaignId}`])
  return updated
}

export async function deleteRewardTier(campaignId: string, tierId: string): Promise<void> {
  if (USE_MOCK) {
    return mockRewards.delete(campaignId, tierId)
  }

  const response = await client.delete<null>(`/campaigns/${campaignId}/rewards/${tierId}`)
  if (response.error) {
    throw new Error(response.error)
  }

  invalidateCache([`rewards:${campaignId}`])
}

export async function joinWaitlist(slug: string, data: WaitlistJoinInput): Promise<WaitlistJoinResponse> {
  const joined = USE_MOCK
    ? await mockWaitlist.join(slug, data)
    : await (async () => {
        const response = await client.post<WaitlistJoinResponse>(`/w/${slug}/signup`, data)
        if (response.error || !response.data) {
          throw new Error(response.error ?? 'Unable to join waitlist')
        }
        return response.data
      })()

  invalidateCache([
    `position:${slug}:${data.email.toLowerCase()}`,
    `signups:${joined.campaign.id}`,
    `stats:${joined.campaign.id}`,
    `campaign:${joined.campaign.id}`,
    `campaign:${joined.campaign.slug}`,
    'campaigns:all',
  ])
  return joined
}

export async function getPosition(slug: string, email: string): Promise<WaitlistPositionResponse> {
  return readWithCache(`position:${slug}:${email.toLowerCase()}`, async () => {
    if (USE_MOCK) {
      return mockWaitlist.getPosition(slug, email)
    }

    const response = await client.get<WaitlistPositionResponse>(`/w/${slug}/position/${encodeURIComponent(email)}`)
    if (response.error || !response.data) {
      throw new Error(response.error ?? 'Unable to load position')
    }
    return response.data
  })
}
