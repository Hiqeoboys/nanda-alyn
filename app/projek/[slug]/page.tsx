import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Fragment } from 'react'
import { Footer } from '@/components/Footer'
import { Pose } from '@/components/Pose'
import { Proses } from '@/components/Proses'
import { projek } from '@/data/projek'
import { absUrl, namaSitus, personSchema, safeJsonLd, siteUrl } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => projek.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = projek.find((item) => item.slug === slug)
  if (!p) return {}
  const judul = `${p.nama} | ${namaSitus}`
  const path = `/projek/${p.slug}`
  return {
    title: p.nama,
    description: p.kalimat,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      locale: 'id_ID',
      url: path,
      siteName: namaSitus,
      title: judul,
      description: p.kalimat,
    },
    twitter: {
      card: 'summary_large_image',
      title: judul,
      description: p.kalimat,
    },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const i = projek.findIndex((p) => p.slug === slug)
  if (i < 0) notFound()
  const p = projek[i]
  const base = siteUrl()
  const url = absUrl(`/projek/${p.slug}`)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        url,
        name: p.nama,
        description: p.kalimat,
        inLanguage: 'id-ID',
        image: [absUrl(p.detail.src), absUrl(p.layar.src), ...p.pose.map((f) => absUrl(f.src))],
        creator: personSchema(base),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: namaSitus, item: base },
          { '@type': 'ListItem', position: 2, name: p.nama, item: url },
        ],
      },
    ],
  }

  return (
    <Fragment key={slug}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <main>
        <style>{`:root{--warna:${p.warna}}`}</style>
        <Pose projek={p} />
        <Proses projek={p} />
      </main>
      <Footer />
    </Fragment>
  )
}
