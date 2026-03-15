'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { createBrowserClient } from '@/lib/supabase'
import { cn } from '@/lib/utils'

type SidebarProps = {
  userEmail: string
}

const links = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/campaigns', label: 'Campaigns' },
  { href: '/settings', label: 'Settings' },
]

export function Sidebar({ userEmail }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [pendingHref, setPendingHref] = useState<string | null>(null)

  const content = (
    <div className="flex h-full flex-col bg-[#0D0D0D] p-5">
        <div>
          <Link href="/" className="text-lg font-medium text-[#F5F5F5]">
            Spotly
          </Link>
          <Link
            href="/campaigns/new"
            className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#E8FF59] px-4 py-2 text-sm font-semibold text-[#0A0A0A]! shadow-[0_0_0_1px_rgba(232,255,89,0.25)] hover:bg-[#DFF652]"
            onClick={() => {
              setPendingHref('/campaigns/new')
              setOpen(false)
            }}
          >
            New campaign
          </Link>
        </div>

        <nav className="mt-8 space-y-1">
          {links.map((link) => {
            const pendingActive =
              pendingHref === link.href && !(pathname === link.href || pathname.startsWith(`${link.href}/`))
            const active = pendingActive || pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => {
                  setPendingHref(link.href)
                  setOpen(false)
                }}
                className={cn(
                  'block border-l-2 px-3 py-2 text-sm transition-colors',
                  active
                    ? 'border-[#E8FF59] text-[#F5F5F5]'
                    : 'border-transparent text-[#666666] hover:text-[#F5F5F5]',
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-[#1B1B1B] pt-4">
          <p className="truncate text-xs text-[#666666]">{userEmail}</p>
          <button
            className="mt-2 inline-flex items-center gap-2 text-sm text-[#666666] hover:text-[#F5F5F5]"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true)
              const supabase = createBrowserClient()
              await supabase.auth.signOut()
              router.push('/login')
            }}
          >
            {signingOut ? <Spinner size="sm" /> : null}
            Sign out
          </button>
        </div>
    </div>
  )

  return (
    <>
      <aside className="hidden h-screen w-60 shrink-0 md:block">{content}</aside>

      <button
        className="fixed left-4 top-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#222222] bg-[#111111] text-[#F5F5F5] md:hidden"
        onClick={() => setOpen(true)}
        aria-label="Open sidebar"
      >
        ☰
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} aria-label="Close sidebar" />
          <div className="relative h-full w-60">{content}</div>
        </div>
      ) : null}
    </>
  )
}
