import type { Metadata, Viewport } from 'next'
import { Albert_Sans } from 'next/font/google'
import type { ReactNode } from 'react'
import { Stage } from '@/components/Stage'
import { situs } from '@/data/projek'
import 'lenis/dist/lenis.css'
import './globals.css'

const albert = Albert_Sans({ subsets: ['latin'], weight: '400' })

const nama = `${situs.depan} ${situs.belakang}`
export const metadata: Metadata = {
  title: nama,
  description: `${nama}, desainer pakaian.`,
  icons: { icon: 'data:,' },
}
export const viewport: Viewport = { themeColor: '#fbfbfa', colorScheme: 'light', viewportFit: 'cover' }

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={albert.className} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Stage />
        <div className="halaman">{children}</div>
      </body>
    </html>
  )
}
