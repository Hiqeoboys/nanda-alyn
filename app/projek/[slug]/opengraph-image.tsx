import { notFound } from 'next/navigation'
import { projek, situs } from '@/data/projek'
import { OG_SIZE, OG_TYPE, renderOgCard } from '@/lib/og'
import { namaSitus } from '@/lib/seo'

export const alt = `Koleksi pakaian ${namaSitus}`
export const size = OG_SIZE
export const contentType = OG_TYPE

export const generateStaticParams = () => projek.map(({ slug }) => ({ slug }))

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = projek.find((item) => item.slug === slug)
  if (!p) notFound()
  return renderOgCard({
    judul: p.nama,
    ringkas: p.kalimat,
    catatan: `Koleksi · ${situs.peran}`,
    foto: p.closeup,
    warna: p.warna,
  })
}
