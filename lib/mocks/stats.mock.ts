import type { DashboardStats } from '../types'
import { mockSignups } from './signups.mock'
import { delay } from './delay'

export const mockStats = {
  get: async (campaignId: string): Promise<DashboardStats> => {
    await delay()
    const signups = await mockSignups.getAll(campaignId)
    const signupsToday = signups.filter((signup) => {
      const joined = new Date(signup.joinedAt).getTime()
      return joined > Date.now() - 1000 * 60 * 60 * 24
    }).length

    const referred = signups.filter((signup) => signup.referredBy).length
    const topReferrer = [...signups].sort((left, right) => right.referralCount - left.referralCount)[0] ?? null

    return {
      totalSignups: signups.length,
      signupsToday,
      referralRate: signups.length > 0 ? Math.round((referred / signups.length) * 100) : 0,
      topReferrer,
    }
  },
}
