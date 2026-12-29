import type { Metadata } from 'next'
import { Footer } from '@/components/Footer'
import { Tentang } from '@/components/Tentang'
import { tentang } from '@/data/projek'
import { absUrl, namaSitus, personSchema, safeJsonLd, siteUrl } from '@/lib/seo'

const judul = `Tentang | ${namaSitus}`

export const metadata: Metadata = {
  title: 'Tentang',
  description: tentang.kalimat,
  alternates: { canonical: '/tentang' },
  openGraph: {
    type: 'profile',
    locale: 'id_ID',
    url: '/tentang',
    siteName: namaSitus,
    title: judul,
    description: tentang.kalimat,
  },
  twitter: {
    card: 'summary_large_image',
    title: judul,
    description: tentang.kalimat,
  },
}

export default function Page() {
  const base = siteUrl()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        url: absUrl('/tentang'),
        name: judul,
        description: tentang.kalimat,
        inLanguage: 'id-ID',
        mainEntity: { '@id': `${base}/#person` },
      },
      personSchema(base),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: namaSitus, item: base },
          { '@type': 'ListItem', position: 2, name: 'Tentang', item: absUrl('/tentang') },
        ],
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <Tentang />
      <Footer tentang={false} />
    </>
  )
}
