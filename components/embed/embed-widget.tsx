'use client'

import { useEffect } from 'react'
import type { Campaign, RewardTier, WaitlistPositionResponse } from '@/lib/types'
import { WaitlistWidget } from '@/components/waitlist/waitlist-widget'

interface EmbedWidgetProps {
  campaign: Campaign
  rewards: RewardTier[]
  slug: string
  positionData: WaitlistPositionResponse | null
}

export function EmbedWidget({
  campaign,
  rewards,
  slug,
  positionData,
}: EmbedWidgetProps) {
  // Send height to parent via postMessage
  useEffect(() => {
    function sendHeight() {
      window.parent.postMessage(
        {
          type: 'spotly-resize',
          id: campaign.id,
          height: document.body.scrollHeight,
        },
        '*',
      )
    }

    sendHeight()

    // Re-send on resize and mutation
    const observer = new MutationObserver(sendHeight)
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    })

    window.addEventListener('resize', sendHeight)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', sendHeight)
    }
  }, [campaign.id])

  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5">
      <WaitlistWidget
        campaign={campaign}
        rewards={rewards}
        slug={slug}
        initialSignup={positionData?.signup ?? null}
        initialPosition={positionData}
        compact
      />

      <div className="mt-4 text-center">
        <a
          href="https://spotly.so"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] text-[#444444] transition-colors hover:text-[#666666]"
        >
          Powered by Spotly
        </a>
      </div>
    </div>
  )
}
