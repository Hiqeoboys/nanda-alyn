import { situs, tentang } from '../data/projek.ts'

export const namaSitus = `${situs.depan} ${situs.belakang}`
export const namaTampil = 'Nanda Alyn'

const parseOrigin = (raw?: string): string | null => {
  if (!raw) return null
  const kandidat = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const u = new URL(kandidat)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    return u.origin
  } catch {
    return null
  }
}

export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  return (
    parseOrigin(env.NEXT_PUBLIC_SITE_URL) ??
    parseOrigin(env.VERCEL_PROJECT_PRODUCTION_URL) ??
    parseOrigin(env.VERCEL_URL) ??
    situs.url.replace(/\/+$/, '')
  )
}

export const absUrl = (path: string, env: Record<string, string | undefined> = process.env): string =>
  new URL(path, `${siteUrl(env)}/`).toString()

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029')
}

export function personSchema(base: string) {
  return {
    '@type': 'Person',
    '@id': `${base}/#person`,
    name: namaTampil,
    alternateName: namaSitus,
    jobTitle: situs.peran,
    description: situs.tentang,
    url: base,
    image: `${base}${tentang.potret.src}`,
    email: `mailto:${situs.email}`,
    sameAs: [situs.linkedin],
  }
}
