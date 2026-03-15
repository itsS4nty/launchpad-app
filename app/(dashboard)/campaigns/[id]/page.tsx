'use client'

import Link from 'next/link'
import { useParams, usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { LaunchModal } from '@/components/dashboard/launch-modal'
import { SignupsTable } from '@/components/dashboard/signups-table'
import { StatsCard } from '@/components/dashboard/stats-card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/components/ui/toast'
import { getCampaign, getCampaignStats, getSignups, updateCampaign } from '@/lib/api'
import type { Campaign, DashboardStats, Signup } from '@/lib/types'

export default function CampaignDetailPage() {
  const params = useParams<{ id: string }>()
  const pathname = usePathname()
  const router = useRouter()
  const { show } = useToast()

  const [campaign, setCampaign] = useState<Campaign | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [signups, setSignups] = useState<Signup[]>([])
  const [loading, setLoading] = useState(true)
  const [launchOpen, setLaunchOpen] = useState(false)
  const [launching, setLaunching] = useState(false)

  useEffect(() => {
    const load = async () => {
      const [campaignData, statsData, signupsData] = await Promise.all([
        getCampaign(params.id),
        getCampaignStats(params.id),
        getSignups(params.id),
      ])

      setCampaign(campaignData)
      setStats(statsData)
      setSignups(signupsData)
      setLoading(false)
    }

    void load()
  }, [params.id])

  const tabs = useMemo(
    () => [
      { label: 'Signups', href: `/campaigns/${params.id}` },
      { label: 'Rewards', href: `/campaigns/${params.id}/rewards` },
      { label: 'Settings', href: `/campaigns/${params.id}/settings` },
    ],
    [params.id],
  )

  if (loading || !campaign || !stats) {
    return <div className="h-60 animate-pulse rounded-2xl bg-[#111111]" />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold">{campaign.name}</h1>
          <Badge variant={campaign.status === 'active' ? 'success' : 'default'}>{campaign.status}</Badge>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/campaigns/${campaign.id}/settings`} className="rounded-full border border-[#222222] px-4 py-2 text-sm">
            Settings
          </Link>
          {campaign.status === 'active' ? (
            <button
              onClick={() => setLaunchOpen(true)}
              className="rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-medium text-black"
            >
              Launch →
            </button>
          ) : null}
        </div>
      </div>

      <div className="border-b border-[#222222]">
        <div className="flex gap-5">
          {tabs.map((tab) => {
            const active = pathname === tab.href
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`border-b-2 pb-2 text-sm ${active ? 'border-[#E8FF59] text-[#F5F5F5]' : 'border-transparent text-[#666666]'}`}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatsCard label="Total" value={stats.totalSignups} />
        <StatsCard label="Today" value={stats.signupsToday} />
        <StatsCard label="Referral rate" value={`${stats.referralRate}%`} />
        <StatsCard label="Top referrer" value={stats.topReferrer?.email ?? '—'} />
      </div>

      <SignupsTable signups={signups} campaignJumpSize={campaign.referralJumpSize} campaignSlug={campaign.slug} />

      <LaunchModal
        open={launchOpen}
        campaignName={campaign.name}
        loading={launching}
        onClose={() => setLaunchOpen(false)}
        onConfirm={async () => {
          setLaunching(true)
          const updated = await updateCampaign(campaign.id, {
            status: 'launched',
            launchedAt: new Date().toISOString(),
          })
          setCampaign(updated)
          setLaunchOpen(false)
          setLaunching(false)
          show('Campaign launched', 'success')
          router.refresh()
        }}
      />
    </div>
  )
}
