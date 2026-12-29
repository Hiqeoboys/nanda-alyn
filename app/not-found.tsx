import type { Metadata } from 'next'
import { Tautan } from '@/components/Tautan'

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main className="hilang">
      <h1>Halaman tidak ditemukan</h1>
      <Tautan href="/">Ke halaman awal</Tautan>
    </main>
  )
}
