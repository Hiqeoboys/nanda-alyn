import type { MetadataRoute } from 'next'
import { absUrl, siteUrl } from '@/lib/seo'

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl()
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: absUrl('/sitemap.xml'),
    host: base,
  }
}
