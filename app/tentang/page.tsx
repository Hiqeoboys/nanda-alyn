import type { Metadata } from 'next'
import { Footer } from '@/components/Footer'
import { Tentang } from '@/components/Tentang'
import { projek, tentang } from '@/data/projek'

export const metadata: Metadata = { title: 'About me', description: tentang.kalimat }

export default function Page() {
  return (
    <>
      <Tentang />
      <Footer projek={projek[0]} indeks={0} tentang={false} />
    </>
  )
}
