import { notFound } from 'next/navigation'
import { EmbedWidget } from '@/components/embed/embed-widget'
import { getCampaign } from '@/lib/api'

export default async function EmbedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let campaign

  try {
    campaign = await getCampaign(id)
  } catch {
    notFound()
  }

  return (
    <main className="bg-transparent p-0">
      <EmbedWidget campaign={campaign} />
    </main>
  )
}
