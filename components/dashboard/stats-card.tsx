// ── Spotly — stats card ────────────────────────────────────────────

interface StatsCardProps {
  label: string
  value: string | number
  delta?: string
  deltaPositive?: boolean
}

export function StatsCard({ label, value, delta, deltaPositive }: StatsCardProps) {
  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5">
      <p className="text-xs text-[#666666]">{label}</p>
      <p className="mt-1 font-mono text-2xl font-medium text-[#F5F5F5]">
        {typeof value === 'number' ? value.toLocaleString('en-US') : value}
      </p>
      {delta && (
        <p
          className={`mt-1 text-xs ${
            deltaPositive === true
              ? 'text-[#E8FF59]'
              : deltaPositive === false
                ? 'text-red-400'
                : 'text-[#666666]'
          }`}
        >
          {delta}
        </p>
      )}
    </div>
  )
}

export function StatsCardSkeleton() {
  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5">
      <div className="h-3 w-20 animate-pulse rounded bg-[#222222]" />
      <div className="mt-3 h-7 w-24 animate-pulse rounded bg-[#222222]" />
      <div className="mt-2 h-3 w-16 animate-pulse rounded bg-[#222222]" />
    </div>
  )
}
