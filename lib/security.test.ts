import assert from 'node:assert/strict'
import test from 'node:test'
import { buildCsp, isReadOnlyAllowed } from './security.ts'

test('CSP produksi memakai nonce tanpa unsafe-eval atau unsafe-inline di script-src', () => {
  const csp = buildCsp({ nonce: 'abc123', isDev: false, isHttps: true })
  assert.match(csp, /script-src 'self' 'nonce-abc123' 'strict-dynamic';/)
  assert.doesNotMatch(csp, /unsafe-eval/)
  assert.match(csp, /frame-ancestors 'none'/)
  assert.match(csp, /object-src 'none'/)
  assert.match(csp, /form-action 'none'/)
  assert.match(csp, /upgrade-insecure-requests/)
})

test('CSP lokal HTTP tidak memaksa upgrade-insecure-requests', () => {
  const csp = buildCsp({ nonce: 'abc123', isDev: false, isHttps: false })
  assert.doesNotMatch(csp, /upgrade-insecure-requests/)
  assert.doesNotMatch(csp, /ws:/)
})

test('CSP dev mengizinkan HMR dan React stack eval', () => {
  const csp = buildCsp({ nonce: 'dev1', isDev: true, isHttps: false })
  assert.match(csp, /script-src 'self' 'nonce-dev1' 'strict-dynamic' 'unsafe-eval';/)
  assert.match(csp, /connect-src 'self' ws: wss:;/)
})

test('situs hanya menerima GET dan HEAD tanpa header Server Action', () => {
  assert.equal(isReadOnlyAllowed('GET', false), true)
  assert.equal(isReadOnlyAllowed('HEAD', false), true)
  assert.equal(isReadOnlyAllowed('POST', false), false)
  assert.equal(isReadOnlyAllowed('PUT', false), false)
  assert.equal(isReadOnlyAllowed('DELETE', false), false)
  assert.equal(isReadOnlyAllowed('GET', true), false)
})
