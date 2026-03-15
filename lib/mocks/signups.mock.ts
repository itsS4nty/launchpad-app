// ── Spotly — mock signups ──────────────────────────────────────────

import type { Signup } from '@/lib/types'
import { delay } from '@/lib/utils'

function generateSignups(): Signup[] {
  const signups: Signup[] = []
  const firstRefCode = Math.random().toString(36).slice(2, 10)

  for (let i = 0; i < 25; i++) {
    const referralCount = Math.floor(Math.random() * 40)
    const refCode = i === 0 ? firstRefCode : Math.random().toString(36).slice(2, 10)
    signups.push({
      id: `signup_${i + 1}`,
      campaignId: 'camp_1',
      email: `user${i + 1}@example.com`,
      name: i % 3 === 0 ? null : `User ${i + 1}`,
      joinOrder: i + 1,
      referralCount,
      effectivePosition: Math.max(1, i + 1 - referralCount * 10),
      refCode,
      referredBy: i > 0 && i % 4 === 0 ? firstRefCode : null,
      joinedAt: new Date(
        Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
      ).toISOString(),
    })
  }

  return signups
}

const MOCK_SIGNUPS: Signup[] = generateSignups()

export const mockSignups = {
  getAll: async (campaignId: string): Promise<Signup[]> => {
    await delay()
    return MOCK_SIGNUPS.filter((s) => s.campaignId === campaignId).map((s) => ({
      ...s,
    }))
  },

  getById: async (id: string): Promise<Signup> => {
    await delay()
    const found = MOCK_SIGNUPS.find((s) => s.id === id)
    if (!found) throw new Error(`Signup ${id} not found`)
    return { ...found }
  },

  getByEmail: async (campaignId: string, email: string): Promise<Signup | null> => {
    await delay()
    const found = MOCK_SIGNUPS.find(
      (s) => s.campaignId === campaignId && s.email === email,
    )
    return found ? { ...found } : null
  },

  /** Internal: add a new signup (used by waitlist mock) */
  add: (signup: Signup): void => {
    MOCK_SIGNUPS.push(signup)
  },

  /** Expose for stats mock */
  getRaw: (): Signup[] => MOCK_SIGNUPS,
}
