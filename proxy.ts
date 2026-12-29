import { NextResponse, type NextRequest } from 'next/server'
import { buildCsp, isReadOnlyAllowed } from './lib/security'

export function proxy(request: NextRequest) {
  if (!isReadOnlyAllowed(request.method, request.headers.has('next-action'))) {
    return new NextResponse('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD' },
    })
  }

  if (request.headers.has('next-router-prefetch') || request.headers.get('purpose') === 'prefetch') {
    return NextResponse.next()
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'
  const isHttps = request.nextUrl.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https'
  const csp = buildCsp({ nonce, isDev, isHttps })

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })
  response.headers.set('Content-Security-Policy', csp)
  response.headers.set('Cross-Origin-Resource-Policy', 'same-origin')
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|robots\\.txt|sitemap\\.xml|.*opengraph-image|.*twitter-image|icon|apple-icon|.*\\.(?:jpg|jpeg|png|webp|avif|gif|ico|svg)$).*)',
  ],
}
