'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createBrowserClient } from '@/lib/supabase-browser'
import { useEffect, useState } from 'react'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const navItems = [
  { label: 'Overview', href: '/dashboard', icon: '◻' },
  { label: 'Campaigns', href: '/campaigns', icon: '◈' },
  { label: 'Settings', href: '/settings', icon: '⚙' },
]

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [email, setEmail] = useState<string>('')

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data.user?.email ?? '')
    })
  }, [])

  async function handleSignOut() {
    const supabase = createBrowserClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-60 flex-col bg-[#0D0D0D] border-r border-[#1A1A1A] transition-transform duration-200 md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top */}
        <div className="p-5">
          <Link
            href="/"
            className="font-display text-lg font-medium text-[#F5F5F5] transition-opacity hover:opacity-80"
            onClick={onClose}
          >
            Spotly
          </Link>

          <Link
            href="/campaigns/new"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#E8FF59] px-4 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
            onClick={onClose}
          >
            <span className="text-base">+</span> New campaign
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`group mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                isActive(item.href)
                  ? 'border-l-2 border-[#E8FF59] bg-[#161616] text-[#F5F5F5]'
                  : 'border-l-2 border-transparent text-[#666666] hover:bg-[#111111] hover:text-[#999999]'
              }`}
            >
              <span className="text-xs">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-[#1A1A1A] p-4">
          <p className="truncate text-xs text-[#666666]">{email}</p>
          <button
            onClick={handleSignOut}
            className="mt-2 text-xs text-[#666666] transition-colors hover:text-[#999999]"
          >
            Sign out
          </button>
        </div>
      </aside>
    </>
  )
}
