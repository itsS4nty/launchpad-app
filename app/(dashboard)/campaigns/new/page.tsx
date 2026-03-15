'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { useToast } from '@/components/ui/toast'
import { createCampaign, createRewardTier } from '@/lib/api'
import type { CreateCampaignInput, RewardTier } from '@/lib/types'
import { buildEmbedScript, slugify } from '@/lib/utils'

type DraftTier = Omit<RewardTier, 'id' | 'campaignId'>

const presets = ['#E8FF59', '#7C3AED', '#3B82F6', '#EF4444', '#F97316', '#10B981']

export default function NewCampaignPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [slug, setSlug] = useState('')
  const [jumpSize, setJumpSize] = useState(10)
  const [brandColor, setBrandColor] = useState('#E8FF59')
  const [tiers, setTiers] = useState<DraftTier[]>([])

  const router = useRouter()
  const { show } = useToast()

  const urlPreview = useMemo(() => `app.spotly.so/w/${slug || 'your-slug'}`, [slug])

  const validateBasics = () => {
    if (!name.trim()) {
      setError('Campaign name is required')
      return false
    }
    if (!slug.trim()) {
      setError('Slug is required')
      return false
    }
    if (jumpSize < 1 || jumpSize > 100) {
      setError('Referral jump size must be between 1 and 100')
      return false
    }
    setError(null)
    return true
  }

  const addTier = () => {
    setTiers((current) => [
      ...current,
      {
        positionFrom: 1,
        positionTo: 1,
        rewardType: 'discount',
        rewardDesc: 'Special reward',
        couponCode: null,
        sortOrder: current.length,
      },
    ])
  }

  const submit = async (status: 'draft' | 'active') => {
    setLoading(true)
    setError(null)

    try {
      const payload: CreateCampaignInput = {
        name,
        description,
        slug,
        referralJumpSize: jumpSize,
        brandColor,
      }

      const campaign = await createCampaign(payload)
      if (status === 'active') {
        await Promise.resolve()
      }

      if (tiers.length > 0) {
        await Promise.all(
          tiers.map((tier, index) =>
            createRewardTier(campaign.id, {
              campaignId: campaign.id,
              ...tier,
              sortOrder: index,
            }),
          ),
        )
      }

      show(status === 'active' ? 'Campaign activated' : 'Campaign saved as draft', 'success')
      router.push(`/campaigns/${campaign.id}`)
      router.refresh()
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Unable to create campaign'
      setError(message)
      show(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-semibold">Create campaign</h1>

      <div className="grid grid-cols-3 gap-2">
        {['1 Basics', '2 Rewards', '3 Review'].map((label, index) => {
          const currentStep = index + 1
          const active = currentStep === step
          const completed = currentStep < step
          return (
            <div
              key={label}
              className={`rounded-full border px-3 py-2 text-center text-sm ${
                active
                  ? 'border-[#E8FF59] bg-[#E8FF59] text-black'
                  : completed
                    ? 'border-[#E8FF59] text-[#E8FF59]'
                    : 'border-[#222222] text-[#666666]'
              }`}
            >
              {label}
            </div>
          )
        })}
      </div>

      {step === 1 ? (
        <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
          <div>
            <label className="mb-1 block text-sm text-[#666666]">Campaign name</label>
            <input
              value={name}
              onChange={(event) => {
                const next = event.target.value
                setName(next)
                if (!slug) setSlug(slugify(next))
              }}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[#666666]">Description ({description.length}/200)</label>
            <textarea
              value={description}
              maxLength={200}
              onChange={(event) => setDescription(event.target.value)}
              className="h-24 w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-[#666666]">Slug</label>
            <input
              value={slug}
              onChange={(event) => setSlug(slugify(event.target.value))}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
            />
            <p className="mt-1 text-xs text-[#666666]">{urlPreview}</p>
          </div>
          <div>
            <label className="mb-1 block text-sm text-[#666666]">Referral jump size</label>
            <input
              type="number"
              min={1}
              max={100}
              value={jumpSize}
              onChange={(event) => setJumpSize(Number(event.target.value))}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
            />
            <p className="mt-1 text-xs text-[#666666]">Each referral earns this many spots</p>
          </div>
          <div>
            <label className="mb-2 block text-sm text-[#666666]">Brand color</label>
            <div className="mb-2 flex flex-wrap gap-2">
              {presets.map((color) => (
                <button
                  key={color}
                  onClick={() => setBrandColor(color)}
                  className="h-7 w-7 rounded-full border border-[#222222]"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <input
              value={brandColor}
              onChange={(event) => setBrandColor(event.target.value)}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
            />
          </div>

          <button
            onClick={() => {
              if (validateBasics()) {
                setStep(2)
              }
            }}
            className="rounded-full bg-[#E8FF59] px-5 py-2 text-sm font-medium text-black"
          >
            Continue →
          </button>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
          <p className="text-sm text-[#666666]">Optional. Set what top positions earn at launch.</p>
          {tiers.map((tier, index) => (
            <div key={index} className="grid gap-3 rounded-xl border border-[#222222] p-4 md:grid-cols-5">
              <input
                type="number"
                value={tier.positionFrom}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  setTiers((current) => current.map((item, idx) => (idx === index ? { ...item, positionFrom: next } : item)))
                }}
                className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2"
                placeholder="From"
              />
              <input
                type="number"
                value={tier.positionTo}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  setTiers((current) => current.map((item, idx) => (idx === index ? { ...item, positionTo: next } : item)))
                }}
                className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2"
                placeholder="To"
              />
              <select
                value={tier.rewardType}
                onChange={(event) =>
                  setTiers((current) =>
                    current.map((item, idx) =>
                      idx === index ? { ...item, rewardType: event.target.value as RewardTier['rewardType'] } : item,
                    ),
                  )
                }
                className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2"
              >
                <option value="discount">Discount</option>
                <option value="early_access">Early access</option>
                <option value="feature">Feature</option>
                <option value="custom">Custom</option>
              </select>
              <input
                value={tier.rewardDesc}
                onChange={(event) =>
                  setTiers((current) => current.map((item, idx) => (idx === index ? { ...item, rewardDesc: event.target.value } : item)))
                }
                className="rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2"
                placeholder="Reward description"
              />
              <button
                onClick={() => setTiers((current) => current.filter((_, idx) => idx !== index))}
                className="rounded-lg border border-[#3A1D1D] px-3 py-2 text-[#FCA5A5]"
              >
                ×
              </button>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-3">
            <button onClick={addTier} className="rounded-full border border-[#222222] px-4 py-2 text-sm">
              Add tier
            </button>
            <button onClick={() => setStep(3)} className="rounded-full bg-[#E8FF59] px-5 py-2 text-sm font-medium text-black">
              Continue →
            </button>
            <button onClick={() => setStep(3)} className="text-sm text-[#666666] hover:text-[#F5F5F5]">
              Skip for now
            </button>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
          <h2 className="text-xl font-medium">Review</h2>
          <div className="rounded-xl border border-[#222222] bg-[#0A0A0A] p-4 text-sm text-[#666666]">
            <p>
              <span className="text-[#F5F5F5]">Name:</span> {name}
            </p>
            <p>
              <span className="text-[#F5F5F5]">URL:</span> app.spotly.so/w/{slug}
            </p>
            <p>
              <span className="text-[#F5F5F5]">Jump size:</span> {jumpSize}
            </p>
            <p>
              <span className="text-[#F5F5F5]">Tiers:</span> {tiers.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#222222] bg-[#0A0A0A] p-4 font-mono text-xs text-[#C7D2FE]">
            {buildEmbedScript('generated-id')}
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => void submit('draft')}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#222222] px-4 py-2"
            >
              {loading ? <Spinner size="sm" /> : null}
              Save as draft
            </button>
            <button
              onClick={() => void submit('active')}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E8FF59] px-4 py-3 font-medium text-black"
            >
              {loading ? <Spinner size="sm" /> : null}
              Activate campaign →
            </button>
          </div>
        </section>
      ) : null}

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
    </div>
  )
}
