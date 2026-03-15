'use client'

type HeaderProps = {
  title: string
  onOpenSidebar?: () => void
  rightSlot?: React.ReactNode
}

export function Header({ title, onOpenSidebar, rightSlot }: HeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {onOpenSidebar ? (
          <button
            onClick={onOpenSidebar}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#222222] text-[#F5F5F5] md:hidden"
            aria-label="Open menu"
          >
            ☰
          </button>
        ) : null}
        <h1 className="text-2xl font-semibold text-[#F5F5F5]">{title}</h1>
      </div>
      {rightSlot}
    </div>
  )
}
