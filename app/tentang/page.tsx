import type { Metadata } from 'next'
import { Footer } from '@/components/Footer'
import { Tentang } from '@/components/Tentang'
import { tentang } from '@/data/projek'

export const metadata: Metadata = { title: 'About me', description: tentang.kalimat }

export default function Page() {
  return (
    <>
      <Tentang />
      <Footer tentang={false} />
    </>
  )
}
