import type { Metadata, Viewport } from 'next'
import { Albert_Sans } from 'next/font/google'
import { connection } from 'next/server'
import type { ReactNode } from 'react'
import { Stage } from '@/components/Stage'
import { situs } from '@/data/projek'
import { namaSitus, namaTampil, siteUrl } from '@/lib/seo'
import 'lenis/dist/lenis.css'
import './globals.css'

const albert = Albert_Sans({ subsets: ['latin'], weight: '400' })

const judulUtama = `${namaSitus} | ${situs.peran}`

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: judulUtama,
    template: `%s | ${namaSitus}`,
  },
  description: situs.deskripsi,
  applicationName: namaSitus,
  authors: [{ name: namaTampil, url: situs.linkedin }],
  creator: namaTampil,
  publisher: namaTampil,
  keywords: [
    namaTampil,
    namaSitus,
    'fashion merchandiser',
    'portofolio fashion',
    'merchandising pakaian',
    'pengembangan sampel busana',
    'koleksi pakaian',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: namaSitus,
    title: judulUtama,
    description: situs.deskripsi,
  },
  twitter: {
    card: 'summary_large_image',
    title: judulUtama,
    description: situs.deskripsi,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
}
export const viewport: Viewport = { themeColor: '#fbfbfa', colorScheme: 'light', viewportFit: 'cover' }

export default async function Layout({ children }: { children: ReactNode }) {
  // Dinamis per permintaan agar Next.js menyisipkan nonce CSP segar dari proxy.ts.
  await connection()
  return (
    <html lang="id" className={albert.className} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Stage />
        <div className="halaman">{children}</div>
      </body>
    </html>
  )
}
