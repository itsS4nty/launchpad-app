import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'success' | 'warning' | 'muted' | 'danger'

type BadgeProps = {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[#161616] text-[#F5F5F5] border-[#222222]',
  success: 'bg-[#1A220B] text-[#E8FF59] border-transparent',
  warning: 'bg-[#231A0A] text-[#D9A441] border-transparent',
  muted: 'bg-[#1A1A1A] text-[#666666] border-transparent',
  danger: 'bg-[#2A1111] text-[#FCA5A5] border-transparent',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
