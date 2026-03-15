'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import type { Campaign } from '@/lib/types'
import { StatusBadge } from '@/components/ui/badge'
import { timeAgo, copyToClipboard } from '@/lib/utils'
import { APP_URL } from '@/lib/config'
import { useState } from 'react'

interface CampaignCardProps {
  campaign: Campaign
  index?: number
}

export function CampaignCard({ campaign, index = 0 }: CampaignCardProps) {
  const [copied, setCopied] = useState(false)

  const embedScript = `<script src="${APP_URL}/embed.js" data-id="${campaign.id}"></script>`

  async function handleCopyEmbed(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    const ok = await copyToClipboard(embedScript)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      className="group relative rounded-2xl border border-[#222222] bg-[#111111] p-5 transition-colors hover:border-[#333333]"
    >
      {/* Copy embed button */}
      <div className="absolute right-4 top-4">
        <button
          onClick={handleCopyEmbed}
          className="relative rounded-lg p-1.5 text-[#666666] transition-colors hover:bg-[#222222] hover:text-[#F5F5F5]"
          title="Copy embed script"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          {copied && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#E8FF59] px-2 py-1 text-xs font-medium text-black"
            >
              Copied!
            </motion.span>
          )}
        </button>
      </div>

      {/* Name + Status */}
      <div className="flex items-center gap-2">
        <h3 className="font-medium text-[#F5F5F5]">{campaign.name}</h3>
        <StatusBadge status={campaign.status} />
      </div>

      {/* Description */}
      <p className="mt-1 text-sm text-[#666666] line-clamp-1">
        {campaign.description}
      </p>

      {/* Signups */}
      <p className="mt-4 font-mono text-2xl font-medium text-[#F5F5F5]">
        {campaign.totalSignups.toLocaleString('en-US')}
      </p>
      <p className="text-xs text-[#666666]">total signups</p>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-[#444444]">
          Created {timeAgo(campaign.createdAt)}
        </p>
        <Link
          href={`/campaigns/${campaign.id}`}
          className="text-xs text-[#E8FF59] transition-opacity hover:opacity-80"
        >
          View →
        </Link>
      </div>
    </motion.div>
  )
}

export function CampaignCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5">
      <div className="flex items-center gap-2">
        <div className="h-4 w-28 animate-pulse rounded bg-[#222222]" />
        <div className="h-5 w-14 animate-pulse rounded-full bg-[#222222]" />
      </div>
      <div className="mt-2 h-3 w-full animate-pulse rounded bg-[#1A1A1A]" />
      <div className="mt-6 h-8 w-20 animate-pulse rounded bg-[#222222]" />
      <div className="mt-1 h-3 w-16 animate-pulse rounded bg-[#1A1A1A]" />
      <div className="mt-4 flex items-center justify-between">
        <div className="h-3 w-24 animate-pulse rounded bg-[#1A1A1A]" />
        <div className="h-3 w-12 animate-pulse rounded bg-[#1A1A1A]" />
      </div>
    </div>
  )
}
