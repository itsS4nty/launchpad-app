'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import type { Campaign, RewardTier, WaitlistPositionResponse } from '@/lib/types'
import { getCampaignBySlug, getRewardTiers, getPosition } from '@/lib/api'
import { WaitlistWidget } from '@/components/waitlist/waitlist-widget'

export default function PublicWaitlistPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = params.slug as string

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [rewards, setRewards] = useState<RewardTier[]>([])
  const [positionData, setPositionData] = useState<WaitlistPositionResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Store ref code from URL if present
    const refCode = searchParams.get('ref')
    if (refCode) {
      localStorage.setItem(`spotly_ref_${slug}`, refCode)
    }
  }, [searchParams, slug])

  useEffect(() => {
    async function load() {
      try {
        const [camp, rews] = await Promise.all([
          getCampaignBySlug(slug),
          // We need to get campaign first for the ID, but for mock we'll
          // load both. In real API, rewards endpoint would accept slug.
          getCampaignBySlug(slug).then((c) => getRewardTiers(c.id)),
        ])

        setCampaign(camp)
        setRewards(rews)

        // Check for existing signup
        const savedEmail = localStorage.getItem(`spotly_email_${slug}`)
        if (savedEmail) {
          try {
            const pos = await getPosition(slug, savedEmail)
            setPositionData(pos)
          } catch {
            // Email not found — clear stored email
            localStorage.removeItem(`spotly_email_${slug}`)
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load waitlist')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
        <div className="w-full max-w-md space-y-4 px-4">
          <div className="h-8 w-32 animate-pulse rounded bg-[#222222]" />
          <div className="h-4 w-48 animate-pulse rounded bg-[#1A1A1A]" />
          <div className="h-12 animate-pulse rounded-xl bg-[#111111]" />
          <div className="h-12 animate-pulse rounded-xl bg-[#111111]" />
          <div className="h-12 animate-pulse rounded-full bg-[#222222]" />
        </div>
      </div>
    )
  }

  if (error || !campaign) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
        <div className="text-center">
          <p className="text-sm text-[#666666]">
            {error ?? 'Waitlist not found'}
          </p>
          <a
            href="https://spotly.so"
            className="mt-4 inline-block text-xs text-[#E8FF59] transition-opacity hover:opacity-80"
          >
            Go to Spotly →
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0A]">
      {/* Minimal nav */}
      <nav className="px-6 py-5">
        <a
          href="https://spotly.so"
          className="font-display text-sm font-medium text-[#F5F5F5] transition-opacity hover:opacity-80"
        >
          Spotly
        </a>
      </nav>

      {/* Content */}
      <div className="flex flex-1 items-center justify-center px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md"
        >
          <WaitlistWidget
            campaign={campaign}
            rewards={rewards}
            slug={slug}
            initialSignup={positionData?.signup ?? null}
            initialPosition={positionData}
          />
        </motion.div>
      </div>

      {/* Footer */}
      <div className="py-6 text-center">
        <a
          href="https://spotly.so"
          className="text-xs text-[#444444] transition-colors hover:text-[#666666]"
        >
          Powered by Spotly
        </a>
      </div>
    </div>
  )
}
