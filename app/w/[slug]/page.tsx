'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useParams, useSearchParams } from 'next/navigation'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { PositionCounter } from '@/components/waitlist/position-counter'
import { RewardBanners } from '@/components/waitlist/reward-banners'
import { ShareButtons } from '@/components/waitlist/share-buttons'
import { Spinner } from '@/components/ui/spinner'
import { getCampaign, getPosition, getRewardTiers, joinWaitlist } from '@/lib/api'
import { APP_URL } from '@/lib/config'
import type { Campaign, RewardTier, WaitlistPositionResponse } from '@/lib/types'
import { buildReferralLink } from '@/lib/utils'

export default function WaitlistPage() {
  const params = useParams<{ slug: string }>()
  const searchParams = useSearchParams()
  const slug = params.slug

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [rewards, setRewards] = useState<RewardTier[]>([])
  const [position, setPosition] = useState<WaitlistPositionResponse | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const emailKey = `spotly_email_${slug}`
  const refKey = `spotly_ref_${slug}`

  useEffect(() => {
    const refCode = searchParams.get('ref')
    if (refCode) {
      window.localStorage.setItem(refKey, refCode)
    }
  }, [refKey, searchParams])

  useEffect(() => {
    const load = async () => {
      try {
        const campaignData = await getCampaign(slug)
        const rewardsData = await getRewardTiers(campaignData.id)
        setCampaign(campaignData)
        setRewards(rewardsData)

        const storedEmail = window.localStorage.getItem(emailKey)
        if (storedEmail) {
          const positionData = await getPosition(slug, storedEmail)
          setPosition(positionData)
          setEmail(storedEmail)
        }
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : 'Unable to load waitlist'
        setError(message)
      } finally {
        setLoading(false)
      }
    }

    void load()
  }, [emailKey, slug])

  const referralLink = useMemo(() => {
    if (!position || !campaign) {
      return ''
    }

    return buildReferralLink(campaign.slug, position.signup.refCode)
  }, [campaign, position])

  const copyLink = async () => {
    if (!referralLink) return
    await navigator.clipboard.writeText(referralLink)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const refCode = window.localStorage.getItem(refKey) ?? undefined
      const joined = await joinWaitlist(slug, { email, name, refCode })
      window.localStorage.setItem(emailKey, joined.signup.email)
      const positionData = await getPosition(slug, joined.signup.email)
      setPosition(positionData)
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Unable to join waitlist'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading || !campaign) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
        <Spinner />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] px-4 py-8 text-[#F5F5F5]">
      <div className="mx-auto max-w-xl">
        <a href="https://spotly.so" className="text-lg font-medium">
          Spotly
        </a>

        <AnimatePresence mode="wait">
          {!position ? (
            <motion.div key="state-a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-10 space-y-6">
              <div>
                <h1 className="font-display text-5xl">{campaign.name}</h1>
                <p className="mt-2 text-[#666666]">{campaign.description}</p>
                <p className="mt-4 text-sm text-[#666666]">{campaign.totalSignups.toLocaleString()} people already on the waitlist</p>
              </div>

              <form onSubmit={onSubmit} className="space-y-3">
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-[#222222] bg-[#111111] px-4 py-3"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#222222] bg-[#111111] px-4 py-3"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E8FF59] px-4 py-3 font-medium text-black"
                >
                  {submitting ? <Spinner size="sm" /> : null}
                  Join the waitlist →
                </button>
              </form>

              <div className="rounded-2xl border border-[#222222] bg-[#111111] p-4">
                <p className="mb-2 text-xs uppercase tracking-wide text-[#666666]">What you can earn</p>
                <ul className="space-y-1 text-sm text-[#F5F5F5]">
                  {rewards.map((tier) => (
                    <li key={tier.id}>
                      #{tier.positionFrom}
                      {tier.positionFrom === tier.positionTo ? '' : `–${tier.positionTo}`} → {tier.rewardDesc}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <motion.div key="state-b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-10 space-y-6">
              <PositionCounter value={position.signup.effectivePosition} />
              <RewardBanners
                position={position.signup.effectivePosition}
                rewards={position.rewards}
                nextTier={position.nextTier}
                refsNeeded={position.refsNeeded}
              />

              {position.nextTier ? (
                <div className="rounded-xl border border-[#222222] bg-[#111111] p-3 text-sm text-[#666666]">
                  {position.refsNeeded} referrals to unlock {position.nextTier.rewardDesc}
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1A1A1A]">
                    <div
                      className="h-full bg-[#E8FF59]"
                      style={{ width: `${Math.min(100, Math.max(5, 100 - position.refsNeeded * 8))}%` }}
                    />
                  </div>
                </div>
              ) : null}

              <div className="space-y-2 rounded-xl border border-[#222222] bg-[#111111] p-4">
                <p className="text-sm text-[#666666]">Share to move up</p>
                <div className="flex items-center gap-2">
                  <input value={referralLink} readOnly className="flex-1 rounded-xl border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-xs" />
                  <button onClick={() => void copyLink()} className="rounded-xl border border-[#222222] px-3 py-2 text-xs">
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <ShareButtons
                  campaignName={campaign.name}
                  position={position.signup.effectivePosition}
                  referralLink={referralLink || `${APP_URL}/w/${campaign.slug}`}
                  onCopy={copyLink}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

        <a href="https://spotly.so" className="mt-10 inline-block text-xs text-[#666666] hover:text-[#F5F5F5]">
          Powered by Spotly
        </a>
      </div>
    </main>
  )
}
