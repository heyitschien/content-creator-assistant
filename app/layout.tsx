import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Content Creator Assistant',
  description: 'Unified search interface for stock media assets from Pexels, Pixabay, and Freesound',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

