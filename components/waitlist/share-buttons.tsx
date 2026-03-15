'use client'

import { useState } from 'react'
import { copyToClipboard } from '@/lib/utils'

interface ShareButtonsProps {
  refLink: string
  campaignName: string
  position: number
  compact?: boolean
}

export function ShareButtons({
  refLink,
  campaignName,
  position,
  compact = false,
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const ok = await copyToClipboard(refLink)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  const tweetText = encodeURIComponent(
    `Just joined the ${campaignName} waitlist — I'm #${position}. Use my link to skip ahead: ${refLink}`,
  )
  const twitterUrl = `https://twitter.com/intent/tweet?text=${tweetText}`

  return (
    <div>
      {!compact && (
        <p className="mb-2 text-xs font-medium text-[#666666]">
          Share to move up
        </p>
      )}

      {/* Ref link */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          readOnly
          value={refLink}
          className={`flex-1 rounded-lg border border-[#222222] bg-[#0A0A0A] px-3 py-2 font-mono text-[#F5F5F5] outline-none ${compact ? 'text-[10px]' : 'text-xs'}`}
        />
        <button
          onClick={handleCopy}
          className="shrink-0 rounded-lg border border-[#222222] px-3 py-2 text-xs text-[#666666] transition-colors hover:border-[#E8FF59] hover:text-[#E8FF59]"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      {/* Share buttons */}
      <div className={`flex gap-2 ${compact ? 'mt-2' : 'mt-3'}`}>
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-lg border border-[#222222] px-3 py-2 text-xs text-[#999999] transition-colors hover:border-[#333333] hover:text-[#F5F5F5]"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Tweet
        </a>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-lg border border-[#222222] px-3 py-2 text-xs text-[#999999] transition-colors hover:border-[#333333] hover:text-[#F5F5F5]"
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
          Copy link
        </button>
      </div>
    </div>
  )
}
