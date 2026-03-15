import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Spotly Embed',
  robots: { index: false, follow: false },
}

export default function EmbedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body
        style={{
          margin: 0,
          padding: 0,
          background: 'transparent',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
          color: '#F5F5F5',
        }}
      >
        {children}
      </body>
    </html>
  )
}
