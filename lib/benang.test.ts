import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buatBenang, cari } from './benang.ts'

test('benang melewati semua simpul, termasuk saat berputar ke atas', () => {
  const simpul = [{ x: 0, y: 0 }, { x: 300, y: 200 }, { x: 200, y: 100 }, { x: 100, y: 600 }]
  const { t, p, y } = buatBenang(simpul)
  for (const s of simpul) assert.ok(t.some((q) => Math.hypot(q.x - s.x, q.y - s.y) < 0.01))
  assert.ok(p.every((v, i) => !i || v > p[i - 1]), 'panjang selalu bertambah')
  assert.ok(y.every((v, i) => !i || v >= y[i - 1]), 'kedalaman tidak pernah berkurang')
})

test('cari menemukan batas, juga di luar deret', () => {
  assert.deepEqual([-5, 0, 2, 2.5, 99].map((v) => cari([0, 1, 2, 2, 5], v)), [0, 0, 3, 3, 4])
})
