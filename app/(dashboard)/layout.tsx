'use client'

import { useState, type ReactNode } from 'react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Header } from '@/components/dashboard/header'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="md:pl-60">
        <Header onMenuToggle={() => setSidebarOpen((o) => !o)} />
        <main className="min-h-screen p-6 md:p-10">{children}</main>
      </div>
    </div>
  )
}
