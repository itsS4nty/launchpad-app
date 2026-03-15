'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { APP_URL } from '@/lib/config'
import type { Campaign } from '@/lib/types'
import { buildEmbedScript, formatRelativeTime } from '@/lib/utils'

type CampaignCardProps = {
  campaign: Campaign
}

const statusToVariant: Record<Campaign['status'], 'default' | 'success' | 'warning' | 'muted'> = {
  draft: 'default',
  active: 'success',
  launched: 'warning',
  closed: 'muted',
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(buildEmbedScript(campaign.id))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
  }

  return (
    <article className="relative rounded-2xl border border-[#222222] bg-[#111111] p-5">
      <button
        onClick={handleCopy}
        className="absolute right-4 top-4 rounded-full border border-[#222222] px-3 py-1 text-xs text-[#666666] hover:text-[#F5F5F5]"
        aria-label="Copy embed script"
      >
        {copied ? 'Copied!' : '</>'}
      </button>

      <div className="pr-16">
        <h3 className="text-lg font-medium text-[#F5F5F5]">{campaign.name}</h3>
        <p className="mt-2 text-sm text-[#666666]">{campaign.description}</p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Badge variant={statusToVariant[campaign.status]}>{campaign.status}</Badge>
      </div>

      <p className="mt-5 font-mono text-3xl font-medium text-[#F5F5F5]">{campaign.totalSignups.toLocaleString()}</p>
      <p className="text-sm text-[#666666]">62% from referrals</p>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-xs text-[#666666]">Created {formatRelativeTime(campaign.createdAt)}</span>
        <Link href={`/campaigns/${campaign.id}`} className="text-sm text-[#E8FF59] hover:underline">
          View →
        </Link>
      </div>

      <p className="mt-3 truncate text-xs text-[#666666]">{APP_URL}/w/{campaign.slug}</p>
    </article>
  )
}
