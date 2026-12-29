import type { MetadataRoute } from 'next'
import { fotoFooter, projek, tentang } from '@/data/projek'
import { absUrl } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absUrl('/'),
      changeFrequency: 'monthly',
      priority: 1,
      images: [absUrl(fotoFooter.src), ...projek.map((p) => absUrl(p.layar.src))],
    },
    {
      url: absUrl('/tentang'),
      changeFrequency: 'monthly',
      priority: 0.8,
      images: [absUrl(tentang.potret.src), ...tentang.cerita.map((f) => absUrl(f.src)), absUrl(tentang.penutup.src)],
    },
    ...projek.map((p) => ({
      url: absUrl(`/projek/${p.slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
      images: [absUrl(p.detail.src), absUrl(p.layar.src), ...p.pose.map((f) => absUrl(f.src))],
    })),
  ]
}
