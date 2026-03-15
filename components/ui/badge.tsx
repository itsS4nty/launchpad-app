// ── Spotly — badge ─────────────────────────────────────────────────

import type { Campaign } from '@/lib/types'

type BadgeVariant = 'lime' | 'gray' | 'blue' | 'muted' | 'amber' | 'red'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  lime: 'bg-[#1A220B] text-[#E8FF59] border-[#2A3A10]',
  gray: 'bg-[#161616] text-[#999999] border-[#222222]',
  blue: 'bg-[#0B1522] text-[#60A5FA] border-[#102A4A]',
  muted: 'bg-[#111111] text-[#666666] border-[#222222]',
  amber: 'bg-[#231A0A] text-[#D9A441] border-[#3A2A0A]',
  red: 'bg-[#220B0B] text-[#FF6B6B] border-[#3A1010]',
}

export function Badge({ children, variant = 'gray', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

// ── Convenience: campaign status badge ─────────────────────────────

const statusConfig: Record<
  Campaign['status'],
  { label: string; variant: BadgeVariant }
> = {
  draft: { label: 'Draft', variant: 'gray' },
  active: { label: 'Active', variant: 'lime' },
  launched: { label: 'Launched', variant: 'blue' },
  closed: { label: 'Closed', variant: 'muted' },
}

export function StatusBadge({ status }: { status: Campaign['status'] }) {
  const { label, variant } = statusConfig[status]
  return <Badge variant={variant}>{label}</Badge>
}
