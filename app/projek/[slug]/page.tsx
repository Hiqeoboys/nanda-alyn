import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Fragment } from 'react'
import { Footer } from '@/components/Footer'
import { Pose } from '@/components/Pose'
import { Proses } from '@/components/Proses'
import { projek } from '@/data/projek'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => projek.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = projek.find((p) => p.slug === slug)
  return { title: p?.nama, description: p?.kalimat }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const i = projek.findIndex((p) => p.slug === slug)
  if (i < 0) notFound()
  const lanjut = (i + 1) % projek.length
  return (
    <Fragment key={slug}>
      <main>
        <style>{`:root{--warna:${projek[i].warna}}`}</style>
        <Pose projek={projek[i]} />
        <Proses projek={projek[i]} />
      </main>
      <Footer projek={projek[lanjut]} indeks={lanjut} />
    </Fragment>
  )
}
