import type { Signup } from '../types'
import { delay } from './delay'

const baseTime = Date.now() - 1000 * 60 * 60 * 24 * 12

const rawSignups = Array.from({ length: 75 }, (_, index) => {
  const joinOrder = index + 1
  const referralCount = (index * 7 + 3) % 18
  const refCode = `ref${(1000 + index).toString(36)}`

  return {
    id: `signup_${joinOrder}`,
    campaignId: 'camp_1',
    email: `user${joinOrder}@example.com`,
    name: index % 4 === 0 ? null : `User ${joinOrder}`,
    joinOrder,
    referralCount,
    effectivePosition: Math.max(1, joinOrder - referralCount * 10),
    refCode,
    referredBy: index > 0 && index % 5 === 0 ? `ref${(1000 + index - 1).toString(36)}` : null,
    joinedAt: new Date(baseTime + index * 1000 * 60 * 35).toISOString(),
  } satisfies Signup
})

const MOCK_SIGNUPS: Signup[] = [...rawSignups]

export const mockSignups = {
  getAll: async (campaignId: string): Promise<Signup[]> => {
    await delay()
    return MOCK_SIGNUPS.filter((signup) => signup.campaignId === campaignId)
      .sort((left, right) => left.effectivePosition - right.effectivePosition)
  },

  getById: async (id: string): Promise<Signup> => {
    await delay()
    const found = MOCK_SIGNUPS.find((signup) => signup.id === id)
    if (!found) {
      throw new Error(`Signup ${id} not found`)
    }
    return found
  },

  getByEmail: async (campaignId: string, email: string): Promise<Signup | null> => {
    await delay()
    return MOCK_SIGNUPS.find(
      (signup) => signup.campaignId === campaignId && signup.email.toLowerCase() === email.toLowerCase(),
    ) ?? null
  },

  create: async (
    campaignId: string,
    data: { email: string; name?: string; refCode?: string },
    jumpSize: number,
  ): Promise<Signup> => {
    await delay()

    const existing = MOCK_SIGNUPS.find(
      (signup) => signup.campaignId === campaignId && signup.email.toLowerCase() === data.email.toLowerCase(),
    )

    if (existing) {
      return existing
    }

    const campaignSignups = MOCK_SIGNUPS.filter((signup) => signup.campaignId === campaignId)
    const joinOrder = campaignSignups.length + 1
    const referralCount = 0

    const newSignup: Signup = {
      id: `signup_${Date.now()}`,
      campaignId,
      email: data.email,
      name: data.name ?? null,
      joinOrder,
      referralCount,
      effectivePosition: Math.max(1, joinOrder - referralCount * jumpSize),
      refCode: Math.random().toString(36).slice(2, 10),
      referredBy: data.refCode ?? null,
      joinedAt: new Date().toISOString(),
    }

    MOCK_SIGNUPS.push(newSignup)
    return newSignup
  },
}
