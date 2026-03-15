import { cn } from '@/lib/utils'

type StatsCardProps = {
  label: string
  value: string | number
  delta?: string
  deltaPositive?: boolean
}

export function StatsCard({ label, value, delta, deltaPositive = true }: StatsCardProps) {
  return (
    <div className="rounded-2xl border border-[#222222] bg-[#111111] p-5">
      <p className="text-xs text-[#666666]">{label}</p>
      <p className="mt-2 font-mono text-2xl font-medium text-[#F5F5F5]">{value}</p>
      {delta ? (
        <p className={cn('mt-2 text-xs', deltaPositive ? 'text-[#86EFAC]' : 'text-[#FCA5A5]')}>{delta}</p>
      ) : null}
    </div>
  )
}
