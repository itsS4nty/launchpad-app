'use client'

type ShareButtonsProps = {
  campaignName: string
  position: number
  referralLink: string
  onCopy: () => Promise<void>
}

export function ShareButtons({ campaignName, position, referralLink, onCopy }: ShareButtonsProps) {
  const tweetText = `Just joined the ${campaignName} waitlist — I'm #${position}. Use my link to skip ahead: ${referralLink}`
  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={tweetUrl}
        target="_blank"
        rel="noreferrer"
        className="rounded-full border border-[#222222] px-4 py-2 text-sm text-[#F5F5F5]"
      >
        Share on X
      </a>
      <button onClick={() => void onCopy()} className="rounded-full border border-[#222222] px-4 py-2 text-sm text-[#F5F5F5]">
        Copy link
      </button>
    </div>
  )
}
