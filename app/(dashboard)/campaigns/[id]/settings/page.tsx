'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import type { Campaign } from '@/lib/types'
import { getCampaign, updateCampaign, deleteCampaign } from '@/lib/api'
import { slugify } from '@/lib/utils'
import { Spinner } from '@/components/ui/spinner'
import { DeleteModal } from '@/components/dashboard/delete-modal'
import { useToast } from '@/components/ui/toast'

const COLOR_PRESETS = [
  '#E8FF59',
  '#7C3AED',
  '#3B82F6',
  '#EF4444',
  '#F97316',
  '#10B981',
]

export default function CampaignSettingsPage() {
  const params = useParams()
  const router = useRouter()
  const toast = useToast()
  const id = params.id as string

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingGeneral, setSavingGeneral] = useState(false)
  const [savingReferral, setSavingReferral] = useState(false)
  const [savingAppearance, setSavingAppearance] = useState(false)
  const [showDelete, setShowDelete] = useState(false)

  // Editable fields
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [slug, setSlug] = useState('')
  const [jumpSize, setJumpSize] = useState(10)
  const [brandColor, setBrandColor] = useState('#E8FF59')
  const [customColor, setCustomColor] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const c = await getCampaign(id)
        setCampaign(c)
        setName(c.name)
        setDescription(c.description)
        setSlug(c.slug)
        setJumpSize(c.referralJumpSize)
        setBrandColor(c.brandColor)
      } catch (err) {
        console.error('Failed to load campaign', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  async function saveGeneral() {
    setSavingGeneral(true)
    try {
      const updated = await updateCampaign(id, {
        name: name.trim(),
        description: description.trim(),
        slug: slug.trim(),
      })
      setCampaign(updated)
      toast.show('General settings saved!', 'success')
    } catch (err) {
      toast.show(err instanceof Error ? err.message : 'Failed to save', 'error')
    } finally {
      setSavingGeneral(false)
    }
  }

  async function saveReferral() {
    setSavingReferral(true)
    try {
      const updated = await updateCampaign(id, { referralJumpSize: jumpSize })
      setCampaign(updated)
      toast.show('Referral settings saved!', 'success')
    } catch (err) {
      toast.show(err instanceof Error ? err.message : 'Failed to save', 'error')
    } finally {
      setSavingReferral(false)
    }
  }

  async function saveAppearance() {
    setSavingAppearance(true)
    try {
      const updated = await updateCampaign(id, { brandColor })
      setCampaign(updated)
      toast.show('Appearance saved!', 'success')
    } catch (err) {
      toast.show(err instanceof Error ? err.message : 'Failed to save', 'error')
    } finally {
      setSavingAppearance(false)
    }
  }

  async function handleDelete() {
    try {
      await deleteCampaign(id)
      toast.show('Campaign deleted', 'success')
      router.push('/campaigns')
    } catch (err) {
      toast.show(err instanceof Error ? err.message : 'Failed to delete', 'error')
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="h-7 w-40 animate-pulse rounded bg-[#222222]" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-[#111111]" />
        ))}
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-[#666666]">Campaign not found</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-2xl"
    >
      <h1 className="font-display text-2xl text-[#F5F5F5]">Settings</h1>

      {/* General */}
      <section className="mt-8">
        <h2 className="text-lg font-medium text-[#F5F5F5]">General</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">Campaign name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 200))}
              rows={3}
              className="w-full resize-none rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
            />
            <p className="mt-1.5 font-mono text-xs text-[#444444]">
              app.spotly.so/w/{slug}
            </p>
          </div>
          <button
            onClick={saveGeneral}
            disabled={savingGeneral}
            className="flex items-center gap-2 rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {savingGeneral && <Spinner size="sm" className="text-black" />}
            Save changes
          </button>
        </div>
      </section>

      <hr className="my-8 border-[#1A1A1A]" />

      {/* Referral settings */}
      <section>
        <h2 className="text-lg font-medium text-[#F5F5F5]">Referral settings</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">Jump size</label>
            <input
              type="number"
              min={1}
              max={100}
              value={jumpSize}
              onChange={(e) =>
                setJumpSize(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))
              }
              className="w-32 rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3 text-sm text-[#F5F5F5] outline-none focus:border-[#E8FF59]"
            />
            <p className="mt-1.5 text-xs text-[#444444]">
              Each referral moves a user up {jumpSize} spots
            </p>
          </div>
          <button
            onClick={saveReferral}
            disabled={savingReferral}
            className="flex items-center gap-2 rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {savingReferral && <Spinner size="sm" className="text-black" />}
            Save
          </button>
        </div>
      </section>

      <hr className="my-8 border-[#1A1A1A]" />

      {/* Widget appearance */}
      <section>
        <h2 className="text-lg font-medium text-[#F5F5F5]">Widget appearance</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-2 block text-xs text-[#666666]">Brand color</label>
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
                  if (/^#[0-9A-Fa-f]{6}$/.test(v)) setBrandColor(v)
                }}
                placeholder="#hex"
                className="w-20 rounded-lg border border-[#222222] bg-[#0A0A0A] px-2 py-1.5 font-mono text-xs text-[#F5F5F5] placeholder-[#444444] outline-none focus:border-[#E8FF59]"
              />
            </div>
          </div>

          {/* Logo upload area (UI only) */}
          <div>
            <label className="mb-1.5 block text-xs text-[#666666]">Logo</label>
            <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-[#333333] text-xs text-[#666666]">
              Upload logo (coming soon)
            </div>
          </div>

          {/* Widget preview */}
          <div className="rounded-xl border border-[#222222] bg-[#161616] p-4">
            <p className="text-xs text-[#666666]">Preview</p>
            <div
              className="mt-3 rounded-xl p-4"
              style={{
                backgroundColor: `${brandColor}10`,
                borderLeft: `3px solid ${brandColor}`,
              }}
            >
              <p className="text-sm font-medium" style={{ color: brandColor }}>
                {name || 'Your Campaign'}
              </p>
              <p className="mt-1 text-xs text-[#999999]">
                Join the waitlist →
              </p>
            </div>
          </div>

          <button
            onClick={saveAppearance}
            disabled={savingAppearance}
            className="flex items-center gap-2 rounded-full bg-[#E8FF59] px-6 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {savingAppearance && <Spinner size="sm" className="text-black" />}
            Save
          </button>
        </div>
      </section>

      <hr className="my-8 border-[#1A1A1A]" />

      {/* Email settings */}
      <section>
        <h2 className="text-lg font-medium text-[#F5F5F5]">Email settings</h2>
        <div className="mt-4 space-y-2">
          <p className="text-sm text-[#999999]">
            Confirmation emails sent from:{' '}
            <span className="font-mono text-[#F5F5F5]">noreply@spotly.so</span>
          </p>
          {(campaign.plan === 'starter' || campaign.plan === 'launch') && (
            <p className="text-xs text-[#666666]">
              Upgrade to Pro for a custom sender domain
            </p>
          )}
        </div>
      </section>

      <hr className="my-8 border-[#1A1A1A]" />

      {/* Danger zone */}
      <section className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="text-lg font-medium text-red-400">Danger zone</h2>
        <p className="mt-2 text-sm text-[#999999]">
          This action is permanent and cannot be undone.
        </p>
        <button
          onClick={() => setShowDelete(true)}
          className="mt-4 rounded-full border border-red-500/30 px-5 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
        >
          Delete campaign
        </button>
      </section>

      <DeleteModal
        open={showDelete}
        onClose={() => setShowDelete(false)}
        campaignName={campaign.name}
        onConfirm={handleDelete}
      />
    </motion.div>
  )
}
