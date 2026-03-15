'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { DeleteModal } from '@/components/dashboard/delete-modal'
import { WaitlistWidget } from '../../../../../components/waitlist/waitlist-widget'
import { useToast } from '@/components/ui/toast'
import { deleteCampaign, getCampaign, getRewardTiers, updateCampaign } from '@/lib/api'
import type { Campaign, RewardTier } from '@/lib/types'
import { slugify } from '@/lib/utils'

const colors = ['#E8FF59', '#7C3AED', '#3B82F6', '#EF4444', '#F97316', '#10B981']

export default function CampaignSettingsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { show } = useToast()

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [tiers, setTiers] = useState<RewardTier[]>([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    const load = async () => {
      const [campaignData, tiersData] = await Promise.all([getCampaign(params.id), getRewardTiers(params.id)])
      setCampaign(campaignData)
      setTiers(tiersData)
    }

    void load()
  }, [params.id])

  const planNote = useMemo(
    () => campaign?.plan === 'starter' || campaign?.plan === 'launch',
    [campaign?.plan],
  )

  if (!campaign) {
    return <div className="h-56 animate-pulse rounded-2xl bg-[#111111]" />
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Campaign settings</h1>

      <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
        <h2 className="text-lg font-medium">General</h2>
        <input
          value={campaign.name}
          onChange={(event) => setCampaign((current) => (current ? { ...current, name: event.target.value } : current))}
          className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
        />
        <textarea
          value={campaign.description}
          onChange={(event) =>
            setCampaign((current) => (current ? { ...current, description: event.target.value } : current))
          }
          className="h-24 w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
        />
        <input
          value={campaign.slug}
          onChange={(event) => setCampaign((current) => (current ? { ...current, slug: slugify(event.target.value) } : current))}
          className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
        />
        <p className="text-xs text-[#666666]">app.spotly.so/w/{campaign.slug}</p>
        <button
          onClick={async () => {
            setSaving(true)
            const updated = await updateCampaign(campaign.id, campaign)
            setCampaign(updated)
            setSaving(false)
            show('General settings saved', 'success')
          }}
          disabled={saving}
          className="rounded-full bg-[#E8FF59] px-5 py-2 text-sm font-medium text-black"
        >
          Save changes
        </button>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
        <h2 className="text-lg font-medium">Referral settings</h2>
        <input
          type="number"
          min={1}
          value={campaign.referralJumpSize}
          onChange={(event) =>
            setCampaign((current) => (current ? { ...current, referralJumpSize: Number(event.target.value) } : current))
          }
          className="w-full rounded-xl border border-[#222222] bg-[#0A0A0A] px-4 py-3"
        />
        <p className="text-xs text-[#666666]">Each referral moves a user up X spots</p>
      </section>

      <section className="space-y-4 rounded-2xl border border-[#222222] bg-[#111111] p-6">
        <h2 className="text-lg font-medium">Widget appearance</h2>
        <div className="flex gap-2">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setCampaign((current) => (current ? { ...current, brandColor: color } : current))}
              className="h-8 w-8 rounded-full border border-[#222222]"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <div className="rounded-xl border border-dashed border-[#333333] p-6 text-center text-sm text-[#666666]">Upload logo</div>
        <WaitlistWidget campaign={campaign} rewards={tiers} position={10} compact />
      </section>

      <section className="space-y-3 rounded-2xl border border-[#222222] bg-[#111111] p-6">
        <h2 className="text-lg font-medium">Email settings</h2>
        <p className="text-sm text-[#666666]">Confirmation emails sent from: noreply@spotly.so</p>
        {planNote ? <p className="text-sm text-[#666666]">Upgrade to Pro for a custom sender domain</p> : null}
      </section>

      <section className="space-y-3 rounded-2xl border border-[#7F1D1D] bg-[#1A0F0F] p-6">
        <h2 className="text-lg font-medium text-[#FCA5A5]">Danger zone</h2>
        <button
          onClick={() => setDeleteOpen(true)}
          className="rounded-full border border-[#7F1D1D] px-4 py-2 text-sm text-[#FCA5A5]"
        >
          Delete campaign
        </button>
      </section>

      <DeleteModal
        open={deleteOpen}
        loading={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          setDeleting(true)
          await deleteCampaign(campaign.id)
          setDeleting(false)
          show('Campaign deleted', 'success')
          router.push('/campaigns')
        }}
      />
    </div>
  )
}
