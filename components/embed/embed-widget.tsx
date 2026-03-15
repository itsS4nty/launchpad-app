'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { PositionCounter } from '@/components/waitlist/position-counter'
import { RewardBanners } from '@/components/waitlist/reward-banners'
import { ShareButtons } from '@/components/waitlist/share-buttons'
import { Spinner } from '@/components/ui/spinner'
import { getPosition, getRewardTiers, joinWaitlist } from '@/lib/api'
import { APP_URL } from '@/lib/config'
import type { Campaign, RewardTier, WaitlistPositionResponse } from '@/lib/types'
import { buildReferralLink } from '@/lib/utils'

type EmbedWidgetProps = {
  campaign: Campaign
}

export function EmbedWidget({ campaign }: EmbedWidgetProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [rewards, setRewards] = useState<RewardTier[]>([])
  const [positionData, setPositionData] = useState<WaitlistPositionResponse | null>(null)
  const [copied, setCopied] = useState(false)

  const storageKey = `spotly_email_${campaign.slug}`

  useEffect(() => {
    const load = async () => {
      const rewardData = await getRewardTiers(campaign.id)
      setRewards(rewardData)

      const existingEmail = window.localStorage.getItem(storageKey)
      if (existingEmail) {
        const data = await getPosition(campaign.slug, existingEmail)
        setPositionData(data)
      }

      setLoading(false)
    }

    void load()
  }, [campaign.id, campaign.slug, storageKey])

  useEffect(() => {
    const payload = {
      type: 'spotly-resize',
      id: campaign.id,
      height: document.body.scrollHeight,
    }

    window.parent.postMessage(payload, '*')
  }, [campaign.id, loading, positionData, rewards.length])

  const referralLink = useMemo(() => {
    if (!positionData) return ''
    return buildReferralLink(campaign.slug, positionData.signup.refCode)
  }, [campaign.slug, positionData])

  const join = async () => {
    setSubmitting(true)
    const joinResponse = await joinWaitlist(campaign.slug, { email })
    const latestPosition = await getPosition(campaign.slug, joinResponse.signup.email)
    setPositionData(latestPosition)
    window.localStorage.setItem(storageKey, joinResponse.signup.email)
    setSubmitting(false)
  }

  const copy = async () => {
    if (!referralLink) return
    await navigator.clipboard.writeText(referralLink)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1000)
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5 text-center text-[#666666]" style={{ fontFamily: 'system-ui, sans-serif' }}>
        <Spinner className="mx-auto" />
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5" style={{ fontFamily: 'system-ui, sans-serif' }}>
      <AnimatePresence mode="wait">
        {!positionData ? (
          <motion.div key="signup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <h2 className="text-sm font-medium text-[#F5F5F5]">{campaign.name}</h2>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-xl border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-sm text-[#F5F5F5]"
              />
              <button
                onClick={() => void join()}
                disabled={submitting || !email}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E8FF59] px-4 py-2 text-sm font-medium text-black"
              >
                {submitting ? <Spinner size="sm" /> : null}
                Join →
              </button>
            </div>

            <p className="truncate text-xs text-[#666666]">
              {rewards
                .map((tier) => `#${tier.positionFrom}${tier.positionFrom === tier.positionTo ? '' : `–${tier.positionTo}`} → ${tier.rewardDesc}`)
                .join(' · ')}
            </p>
          </motion.div>
        ) : (
          <motion.div key="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <PositionCounter value={positionData.signup.effectivePosition} compact />
            <RewardBanners
              position={positionData.signup.effectivePosition}
              rewards={rewards}
              refsNeeded={positionData.refsNeeded}
              nextTier={positionData.nextTier}
              compact
              limit={2}
            />
            <div className="flex items-center gap-2">
              <input value={referralLink} readOnly className="flex-1 rounded-xl border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-xs" />
              <button onClick={() => void copy()} className="rounded-xl border border-[#222222] px-3 py-2 text-xs">
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <ShareButtons
              campaignName={campaign.name}
              position={positionData.signup.effectivePosition}
              referralLink={referralLink || `${APP_URL}/w/${campaign.slug}`}
              onCopy={copy}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
