import { Sidebar } from '@/components/dashboard/sidebar'
import { createServerClient } from '@/lib/supabase'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="flex min-h-screen bg-[#0A0A0A] text-[#F5F5F5]">
      <Sidebar userEmail={user?.email ?? 'founder@spotly.so'} />
      <main className="min-h-screen flex-1 overflow-y-auto bg-[#0A0A0A] p-6 md:p-10">{children}</main>
    </div>
  )
}
