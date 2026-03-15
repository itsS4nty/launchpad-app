import { formatDistanceToNow } from 'date-fns'
import { APP_URL } from './config'
import type { RewardTier, Signup } from './types'

export function cn(...classNames: Array<string | false | null | undefined>): string {
  return classNames.filter(Boolean).join(' ')
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function formatRelativeTime(iso: string): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true })
}

export function getCampaignStatusClasses(status: string): string {
  if (status === 'active') return 'bg-[#1A220B] text-[#E8FF59]'
  if (status === 'launched') return 'bg-[#101B2A] text-[#60A5FA]'
  if (status === 'draft') return 'bg-[#1E1E1E] text-[#9CA3AF]'
  return 'bg-[#1E1E1E] text-[#666666]'
}

export function buildEmbedScript(campaignId: string): string {
  return `<script src=\"${APP_URL}/embed.js\" data-id=\"${campaignId}\"></script>`
}

export function buildReferralLink(slug: string, refCode: string): string {
  return `${APP_URL}/w/${slug}?ref=${encodeURIComponent(refCode)}`
}

export function findNextTier(position: number, tiers: RewardTier[]): RewardTier | null {
  const sorted = [...tiers].sort((a, b) => a.positionFrom - b.positionFrom)
  return sorted.find((tier) => tier.positionFrom < position) ?? null
}

export function refsNeededForTier(signup: Signup, tier: RewardTier, jumpSize: number): number {
  if (signup.effectivePosition <= tier.positionTo) return 0
  const neededSpots = signup.effectivePosition - tier.positionTo
  return Math.ceil(neededSpots / Math.max(1, jumpSize))
}

export function csvFromSignups(signups: Signup[]): string {
  const header = ['Email', 'Name', 'Join Order', 'Referrals', 'Position', 'Joined At']
  const rows = signups.map((signup) => [
    signup.email,
    signup.name ?? '',
    String(signup.joinOrder),
    String(signup.referralCount),
    String(signup.effectivePosition),
    signup.joinedAt,
  ])

  return [header, ...rows]
    .map((row) => row.map((col) => `\"${col.replace(/\"/g, '""')}\"`).join(','))
    .join('\n')
}
