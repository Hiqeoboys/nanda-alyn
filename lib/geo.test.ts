import assert from 'node:assert/strict'
import test from 'node:test'
import { cover, geo, hit, wrap } from './geo.ts'

const dekat = (a: number, b: number, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} bukan ${b}`)

for (const [w, h] of [[1440, 900], [1920, 1080], [844, 390], [390, 844], [375, 667], [768, 1024]]) {
  test(`layar ${w}x${h}: 39% di tengah, 78% di tepi, foto tengah 60% lebar`, () => {
    const g = geo(w, h)
    const tinggi = (sudut: number) => ((g.h / (1 + Math.cos(sudut))) * w) / 2 / h
    dekat(tinggi(0), 0.39)
    dekat(tinggi(Math.PI / 2), 0.78)
    dekat(Math.tan(g.W / 4), 0.6)
  })
}

test('loop: panel pindah sisi hanya saat jauh di luar pandangan', () => {
  for (let pos = -12; pos < 12; pos += 0.01) {
    const tampak = [0, 1, 2, 3, 4].map((i) => wrap(i - pos, 5)).filter((o) => Math.abs(o) < 1.3)
    assert.ok(tampak.length >= 2)
    for (const o of tampak) assert.ok(Math.abs(wrap(o + 0.01, 5) - o - 0.01) < 1e-9)
  }
})

test('cover mengikuti titik fokus', () => {
  assert.deepEqual(cover(2, [0, 50], 1), [0, 0, 0.5, 1])
  assert.deepEqual(cover(2, [100, 50], 1), [0.5, 0, 0.5, 1])
})

test('hit mengenali foto tengah, tetangga, dan ruang kosong', () => {
  const g = geo(1440, 900)
  assert.equal(hit(g, 1440, 900, 720, 450), 0)
  assert.equal(hit(g, 1440, 900, 60, 450), -1)
  assert.equal(hit(g, 1440, 900, 1400, 450), 1)
  assert.equal(hit(g, 1440, 900, 720, 100), null)

  const gp = geo(390, 844)
  assert.equal(hit(gp, 390, 844, 195, 422), 0)
  assert.equal(hit(gp, 390, 844, 24, 422), -1)
  assert.equal(hit(gp, 390, 844, 366, 422), 1)
  assert.equal(hit(gp, 390, 844, 195, 80), null)
  assert.equal(hit(gp, 390, 844, 195, 780), null)
})
