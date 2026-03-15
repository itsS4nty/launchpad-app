'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import type { RewardTier } from '@/lib/types'
import { createCampaign, createRewardTier } from '@/lib/api'
import { slugify, copyToClipboard } from '@/lib/utils'
import { APP_URL } from '@/lib/config'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/components/ui/toast'

const COLOR_PRESETS = [
  '#E8FF59',
  '#7C3AED',
  '#3B82F6',
  '#EF4444',
  '#F97316',
  '#10B981',
]

interface TierDraft {
  key: string
  positionFrom: number
  positionTo: number
  rewardType: RewardTier['rewardType']
  rewardDesc: string
  couponCode: string
  isSingle: boolean
}

export default function NewCampaignPage() {
  const router = useRouter()
  const toast = useToast()
  const [step, setStep] = useState(1)

  // ── Step 1 state ─────────────────────────────────────────────────
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [jumpSize, setJumpSize] = useState(10)
  const [brandColor, setBrandColor] = useState('#E8FF59')
  const [customColor, setCustomColor] = useState('')

  // ── Step 2 state ─────────────────────────────────────────────────
  const [tiers, setTiers] = useState<TierDraft[]>([])

  // ── Step 3 state ─────────────────────────────────────────────────
  const [loading, setLoading] = useState(false)

  // ── Helpers ──────────────────────────────────────────────────────
  function handleNameChange(value: string) {
    setName(value)
    if (!slugEdited) setSlug(slugify(value))
  }

  function addTier() {
    const last = tiers[tiers.length - 1]
    const from = last ? last.positionTo + 1 : 1
    setTiers((prev) => [
      ...prev,
      {
        key: `tier_${Date.now()}`,
        positionFrom: from,
        positionTo: from + 9,
        rewardType: 'discount',
        rewardDesc: '',
        couponCode: '',
        isSingle: false,
      },
    ])
  }

  function updateTier(key: string, updates: Partial<TierDraft>) {
    setTiers((prev) =>
      prev.map((t) => (t.key === key ? { ...t, ...updates } : t)),
    )
  }

  function removeTier(key: string) {
    setTiers((prev) => prev.filter((t) => t.key !== key))
  }

  // ── Validation ───────────────────────────────────────────────────
  function canProceedStep1() {
    return name.trim().length > 0 && slug.trim().length > 0
  }

  // ── Submit ───────────────────────────────────────────────────────
  async function handleSubmit(asDraft: boolean) {
    setLoading(true)
    try {
      const campaign = await createCampaign({
        name: name.trim(),
        description: description.trim(),
        slug: slug.trim(),
        referralJumpSize: jumpSize,
        brandColor,
      })

      // Create reward tiers
      for (let i = 0; i < tiers.length; i++) {
        const t = tiers[i]
        await createRewardTier(campaign.id, {
          campaignId: campaign.id,
          positionFrom: t.positionFrom,
          positionTo: t.isSingle ? t.positionFrom : t.positionTo,
          rewardType: t.rewardType,
          rewardDesc: t.rewardDesc,
          couponCode: t.couponCode || null,
          sortOrder: i,
        })
      }

      if (!asDraft) {
        // Activate campaign (in real app this would be a status update)
      }

      toast.show('Campaign created!', 'success')
      router.push(`/campaigns/${campaign.id}`)
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : 'Failed to create campaign',
        'error',
      )
    } finally {
      setLoading(false)
    }
  }

  const generatedId = `camp_preview_${slug || 'your-campaign'}`

  // ── Render ───────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-2xl"
    >
      <h1 className="font-display text-2xl text-[#F5F5F5]">New campaign</h1>

      {/* Progress indicator */}
      <div className="mt-6 flex gap-2">
        {[
          { n: 1, label: 'Basics' },
          { n: 2, label: 'Rewards' },
          { n: 3, label: 'Review' },
        ].map(({ n, label }) => (
          <div
            key={n}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              n === step
                ? 'border-[#E8FF59] bg-[#E8FF59] text-black'
                : n < step
                  ? 'border-[#E8FF59] text-[#E8FF59]'
                  : 'border-[#333333] text-[#666666]'
            }`}
          >
            {n} {label}
          </div>
        ))}
      </div>

      {/* Steps */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="mt-8 space-y-6"
          >
            {/* Name */}
            <div>
              <label className="mb-1.5 block text-xs text-[#666666]">
                Campaign name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Pulseboard"
                className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs text-[#666666]">
                Description
                <span>{description.length}/200</span>
              </label>
              <textarea
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value.slice(0, 200))
                }
                rows={3}
                placeholder="What's your product about?"
                className="w-full resize-none rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
              />
            </div>

            {/* Slug */}
            <div>
              <label className="mb-1.5 block text-xs text-[#666666]">
                Slug <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlug(slugify(e.target.value))
                  setSlugEdited(true)
                }}
                className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
              />
              <p className="mt-1.5 font-mono text-xs text-[#444444]">
                app.spotly.so/w/{slug || '…'}
              </p>
            </div>

            {/* Jump size */}
            <div>
              <label className="mb-1.5 block text-xs text-[#666666]">
                Referral jump size
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={jumpSize}
                onChange={(e) =>
                  setJumpSize(
                    Math.max(1, Math.min(100, parseInt(e.target.value) || 1)),
                  )
                }
                className="w-32 rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
              />
              <p className="mt-1.5 text-xs text-[#444444]">
                Each referral earns this many spots
              </p>
            </div>

            {/* Brand color */}
            <div>
              <label className="mb-2 block text-xs text-[#666666]">
                Brand color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      setBrandColor(color)
                      setCustomColor('')
                    }}
                    className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                      brandColor === color
                        ? 'border-white scale-110'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <input
                  type="text"
                  value={customColor}
                  onChange={(e) => {
                    const v = e.target.value
                    setCustomColor(v)
                    if (/^#[0-9A-Fa-f]{6}$/.test(v)) {
                      setBrandColor(v)
                    }
                  }}
                  placeholder="#hex"
                  className="w-20 rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 font-mono text-xs text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
                />
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1()}
              className="rounded-full bg-[#E8FF59] px-6 py-3 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-30"
            >
              Continue →
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="mt-8 space-y-4"
          >
            <p className="text-sm text-[#666666]">
              Optional. Set what top positions earn at launch.
            </p>

            {tiers.map((tier) => (
              <div
                key={tier.key}
                className="rounded-xl border border-[#222222] bg-[#111111] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start gap-3">
                  {/* Single toggle */}
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={tier.isSingle}
                      onChange={(e) =>
                        updateTier(tier.key, { isSingle: e.target.checked })
                      }
                      className="accent-[#E8FF59]"
                    />
                    <span className="text-xs text-[#666666]">Single (#1)</span>
                  </label>

                  {/* Position */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-[#666666]">#</span>
                    <input
                      type="number"
                      min={1}
                      value={tier.positionFrom}
                      onChange={(e) =>
                        updateTier(tier.key, {
                          positionFrom: Math.max(1, parseInt(e.target.value) || 1),
                        })
                      }
                      className="w-16 rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
                    />
                    {!tier.isSingle && (
                      <>
                        <span className="text-xs text-[#666666]">to #</span>
                        <input
                          type="number"
                          min={tier.positionFrom}
                          value={tier.positionTo}
                          onChange={(e) =>
                            updateTier(tier.key, {
                              positionTo: Math.max(
                                tier.positionFrom,
                                parseInt(e.target.value) || tier.positionFrom,
                              ),
                            })
                          }
                          className="w-16 rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
                        />
                      </>
                    )}
                  </div>

                  {/* Type */}
                  <select
                    value={tier.rewardType}
                    onChange={(e) =>
                      updateTier(tier.key, {
                        rewardType: e.target.value as RewardTier['rewardType'],
                      })
                    }
                    className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 text-xs text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
                  >
                    <option value="discount">Discount</option>
                    <option value="early_access">Early Access</option>
                    <option value="feature">Feature</option>
                    <option value="custom">Custom</option>
                  </select>

                  {/* Delete */}
                  <button
                    onClick={() => removeTier(tier.key)}
                    className="rounded-lg p-1.5 text-[#666666] transition-colors hover:bg-[#220B0B] hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>

                {/* Description */}
                <input
                  type="text"
                  value={tier.rewardDesc}
                  onChange={(e) =>
                    updateTier(tier.key, { rewardDesc: e.target.value })
                  }
                  placeholder="e.g. 30% off forever"
                  className="w-full rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
                />

                {/* Coupon (discount only) */}
                {tier.rewardType === 'discount' && (
                  <input
                    type="text"
                    value={tier.couponCode}
                    onChange={(e) =>
                      updateTier(tier.key, { couponCode: e.target.value })
                    }
                    placeholder="Coupon code (optional)"
                    className="w-48 rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
                  />
                )}
              </div>
            ))}

            <button
              onClick={addTier}
              className="rounded-xl border border-dashed border-[#333333] px-4 py-3 text-xs text-[#666666] transition-colors hover:border-[#E8FF59] hover:text-[#E8FF59]"
            >
              + Add tier
            </button>

            <div className="flex items-center gap-3 pt-4">
              <button
                onClick={() => setStep(1)}
                className="text-sm text-[#666666] transition-colors hover:text-[#999999]"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="rounded-full bg-[#E8FF59] px-6 py-3 text-sm font-medium text-black transition-opacity hover:opacity-90"
              >
                Continue →
              </button>
              <button
                onClick={() => setStep(3)}
                className="text-sm text-[#666666] transition-colors hover:text-[#999999]"
              >
                Skip for now
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="mt-8 space-y-6"
          >
            {/* Summary */}
            <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6 space-y-4">
              <h3 className="font-medium text-[#F5F5F5]">Summary</h3>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#666666]">Name</p>
                  <p className="text-[#F5F5F5]">{name}</p>
                </div>
                <div>
                  <p className="text-xs text-[#666666]">Slug</p>
                  <p className="font-mono text-[#F5F5F5]">{slug}</p>
                </div>
                <div>
                  <p className="text-xs text-[#666666]">Jump size</p>
                  <p className="text-[#F5F5F5]">{jumpSize} spots</p>
                </div>
                <div>
                  <p className="text-xs text-[#666666]">Brand color</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: brandColor }}
                    />
                    <span className="font-mono text-xs text-[#F5F5F5]">
                      {brandColor}
                    </span>
                  </div>
                </div>
              </div>

              {description && (
                <div>
                  <p className="text-xs text-[#666666]">Description</p>
                  <p className="text-sm text-[#999999]">{description}</p>
                </div>
              )}

              {tiers.length > 0 && (
                <div>
                  <p className="text-xs text-[#666666]">
                    Reward tiers ({tiers.length})
                  </p>
                  <ul className="mt-1 space-y-1">
                    {tiers.map((t) => (
                      <li key={t.key} className="text-xs text-[#999999]">
                        #{t.positionFrom}
                        {!t.isSingle && `–${t.positionTo}`} →{' '}
                        {t.rewardDesc || '(no description)'}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Embed script */}
            <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6">
              <p className="text-xs text-[#666666]">Embed script</p>
              <div className="mt-2 rounded-xl bg-[#0A0A0A] p-4">
                <code className="block whitespace-pre-wrap font-mono text-xs text-[#E8FF59]">
                  {`<script\n  src="${APP_URL}/embed.js"\n  data-id="${generatedId}"\n></script>`}
                </code>
              </div>
              <button
                onClick={() => {
                  copyToClipboard(
                    `<script src="${APP_URL}/embed.js" data-id="${generatedId}"></script>`,
                  )
                  toast.show('Embed script copied!', 'success')
                }}
                className="mt-2 text-xs text-[#E8FF59] transition-opacity hover:opacity-80"
              >
                Copy script
              </button>
            </div>

            {/* Public URL */}
            <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6">
              <p className="text-xs text-[#666666]">Public waitlist URL</p>
              <div className="mt-2 flex items-center gap-2">
                <code className="font-mono text-sm text-[#F5F5F5]">
                  app.spotly.so/w/{slug}
                </code>
                <button
                  onClick={() => {
                    copyToClipboard(`${APP_URL}/w/${slug}`)
                    toast.show('URL copied!', 'success')
                  }}
                  className="text-xs text-[#E8FF59] transition-opacity hover:opacity-80"
                >
                  Copy
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setStep(2)}
                className="text-sm text-[#666666] transition-colors hover:text-[#999999]"
              >
                ← Back
              </button>
              <button
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E8FF59] px-6 py-3 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {loading && <Spinner size="sm" className="text-black" />}
                Activate campaign →
              </button>
              <button
                onClick={() => handleSubmit(true)}
                disabled={loading}
                className="rounded-full border border-[#222222] px-6 py-3 text-sm text-[#999999] transition-colors hover:border-[#333333] hover:text-[#F5F5F5] disabled:opacity-50"
              >
                Save as draft
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
