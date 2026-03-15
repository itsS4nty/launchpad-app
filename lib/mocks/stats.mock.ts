// ── Spotly — mock stats ────────────────────────────────────────────

import type { DashboardStats } from '@/lib/types'
import { delay } from '@/lib/utils'
import { mockSignups } from './signups.mock'

export const mockStats = {
  get: async (_campaignId: string): Promise<DashboardStats> => {
    await delay()
    const signups = mockSignups.getRaw()
    const referred = signups.filter((s) => s.referredBy !== null)
    const rate = signups.length > 0 ? Math.round((referred.length / signups.length) * 100) : 0

    const topReferrer = signups.length > 0
      ? [...signups].sort((a, b) => b.referralCount - a.referralCount)[0]
      : null

    return {
      totalSignups: 847,
      signupsToday: 23,
      referralRate: rate || 62,
      topReferrer: topReferrer ? { ...topReferrer } : null,
    }
  },
}
