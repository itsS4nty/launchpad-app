'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Campaign, RewardTier, Signup, WaitlistPositionResponse } from '@/lib/types'
import { joinWaitlist, getPosition } from '@/lib/api'
import { Spinner } from '@/components/ui/spinner'
import { PositionCounter } from '@/components/waitlist/position-counter'
import { RewardBanners } from '@/components/waitlist/reward-banners'
import { ShareButtons } from '@/components/waitlist/share-buttons'
import { APP_URL } from '@/lib/config'

interface WaitlistWidgetProps {
  campaign: Campaign
  rewards: RewardTier[]
  slug: string
  initialSignup?: Signup | null
  initialPosition?: WaitlistPositionResponse | null
  compact?: boolean
}

export function WaitlistWidget({
  campaign,
  rewards,
  slug,
  initialSignup = null,
  initialPosition = null,
  compact = false,
}: WaitlistWidgetProps) {
  const [stateB, setStateB] = useState(!!initialSignup)
  const [signup, setSignup] = useState<Signup | null>(initialSignup)
  const [positionData, setPositionData] = useState<WaitlistPositionResponse | null>(initialPosition)
  const [nameInput, setNameInput] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      // Get ref code from localStorage
      let refCode: string | undefined
      if (typeof window !== 'undefined') {
        refCode = localStorage.getItem(`spotly_ref_${slug}`) ?? undefined
      }

      const result = await joinWaitlist(slug, {
        email: emailInput,
        name: nameInput || undefined,
        refCode,
      })

      setSignup(result.signup)

      // Store email
      if (typeof window !== 'undefined') {
        localStorage.setItem(`spotly_email_${slug}`, emailInput)
      }

      // Fetch position
      const pos = await getPosition(slug, emailInput)
      setPositionData(pos)
      setStateB(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const refLink = signup
    ? `${APP_URL}/w/${slug}?ref=${signup.refCode}`
    : ''

  return (
    <div className={compact ? '' : 'w-full max-w-md mx-auto'}>
      <AnimatePresence mode="wait">
        {!stateB ? (
          <motion.div
            key="state-a"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Campaign info */}
            {!compact && (
              <>
                <h2 className="font-display text-3xl text-[#F5F5F5]">
                  {campaign.name}
                </h2>
                <p className="mt-2 text-sm text-[#666666]">
                  {campaign.description}
                </p>
                <p className="mt-3 text-xs text-[#444444]">
                  {campaign.totalSignups.toLocaleString()} people already on the
                  waitlist
                </p>
              </>
            )}

            {compact && (
              <p className="mb-3 text-sm font-medium text-[#F5F5F5]">
                {campaign.name}
              </p>
            )}

            {/* Form */}
            <form
              onSubmit={handleJoin}
              className={`${compact ? 'flex items-center gap-2' : 'mt-6 space-y-3'}`}
            >
              {!compact && (
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Your name"
                  disabled={loading}
                  className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59] disabled:opacity-50"
                />
              )}
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
                placeholder="Your email"
                disabled={loading}
                className={`rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59] disabled:opacity-50 ${compact ? 'flex-1' : 'w-full'}`}
              />
              <button
                type="submit"
                disabled={loading}
                className={`flex items-center justify-center gap-2 rounded-full bg-[#E8FF59] text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50 ${compact ? 'shrink-0 px-4 py-3' : 'w-full px-4 py-3'}`}
              >
                {loading && <Spinner size="sm" className="text-black" />}
                {compact ? 'Join →' : 'Join the waitlist →'}
              </button>
            </form>

            {error && (
              <p className="mt-2 text-xs text-red-400">{error}</p>
            )}

            {/* Reward preview */}
            {rewards.length > 0 && (
              <div className={`${compact ? 'mt-3' : 'mt-8'}`}>
                {!compact && (
                  <p className="mb-2 text-xs font-medium text-[#666666]">
                    What you can earn
                  </p>
                )}
                {compact ? (
                  <p className="text-xs text-[#666666]">
                    {rewards
                      .slice(0, 3)
                      .map(
                        (r) =>
                          `#${r.positionFrom}${r.positionFrom !== r.positionTo ? `–${r.positionTo}` : ''} → ${r.rewardDesc}`,
                      )
                      .join(' · ')}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {rewards.map((tier) => (
                      <div
                        key={tier.id}
                        className="rounded-lg border border-[#222222] bg-[#161616] px-3 py-2 text-xs text-[#999999]"
                      >
                        <span className="font-mono text-[#F5F5F5]">
                          #{tier.positionFrom}
                          {tier.positionFrom !== tier.positionTo &&
                            `–${tier.positionTo}`}
                        </span>{' '}
                        → {tier.rewardDesc}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="state-b"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          >
            {/* Position */}
            <PositionCounter
              position={signup?.effectivePosition ?? 1}
              compact={compact}
            />

            {/* Reward banners */}
            <div className={compact ? 'mt-3' : 'mt-6'}>
              <RewardBanners
                rewards={rewards}
                position={signup?.effectivePosition ?? 1}
                campaign={campaign}
                refsNeeded={positionData?.refsNeeded ?? 0}
                nextTier={positionData?.nextTier ?? null}
                compact={compact}
              />
            </div>

            {/* Progress bar to next tier */}
            {positionData?.nextTier && !compact && (
              <div className="mt-4">
                <p className="text-xs text-[#666666]">
                  {positionData.refsNeeded} referral{positionData.refsNeeded !== 1 ? 's' : ''} to unlock{' '}
                  <span className="text-[#D9A441]">
                    {positionData.nextTier.rewardDesc}
                  </span>
                </p>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#222222]">
                  <div
                    className="h-full rounded-full bg-[#E8FF59] transition-all"
                    style={{
                      width: `${Math.max(5, Math.min(100, ((signup?.referralCount ?? 0) / Math.max(1, (signup?.referralCount ?? 0) + positionData.refsNeeded)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Share */}
            <div className={compact ? 'mt-3' : 'mt-6'}>
              <ShareButtons
                refLink={refLink}
                campaignName={campaign.name}
                position={signup?.effectivePosition ?? 1}
                compact={compact}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
