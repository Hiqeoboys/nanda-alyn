import { Landing } from '@/components/Landing'
import { projek, situs } from '@/data/projek'
import { absUrl, namaSitus, personSchema, safeJsonLd, siteUrl } from '@/lib/seo'

export default function Page() {
  const base = siteUrl()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${base}/#website`,
        url: base,
        name: namaSitus,
        description: situs.deskripsi,
        inLanguage: 'id-ID',
        author: { '@id': `${base}/#person` },
      },
      personSchema(base),
      {
        '@type': 'ItemList',
        name: `Koleksi projek ${namaSitus}`,
        itemListElement: projek.map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: absUrl(`/projek/${p.slug}`),
          name: p.nama,
          image: absUrl(p.layar.src),
        })),
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <Landing />
    </>
  )
}
