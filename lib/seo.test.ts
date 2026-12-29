import assert from 'node:assert/strict'
import test from 'node:test'
import { absUrl, safeJsonLd, siteUrl } from './seo.ts'

test('siteUrl mengikuti prioritas env dan menolak skema non-http', () => {
  assert.equal(siteUrl({ NEXT_PUBLIC_SITE_URL: 'https://alyn.id/' }), 'https://alyn.id')
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'alyn.vercel.app' }), 'https://alyn.vercel.app')
  assert.equal(siteUrl({ VERCEL_URL: 'preview-alyn.vercel.app' }), 'https://preview-alyn.vercel.app')
  assert.equal(siteUrl({ NEXT_PUBLIC_SITE_URL: 'javascript:alert(1)' }), 'https://nandaalyn.com')
  assert.equal(absUrl('/projek/pakaian-1', { NEXT_PUBLIC_SITE_URL: 'https://alyn.id' }), 'https://alyn.id/projek/pakaian-1')
})

test('safeJsonLd mengamankan karakter berbahaya untuk tag script', () => {
  const out = safeJsonLd({ teks: '</script><img src=x onerror=alert(1)>&\u2028\u2029' })
  assert.doesNotMatch(out, /[<>]|&|\u2028|\u2029/)
  assert.match(out, /\\u003c\/script\\u003e/)
})
