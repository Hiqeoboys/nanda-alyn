import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buatKain } from './kain.ts'

const KOL = 20
const BAR = 30
const jalan = (k: ReturnType<typeof buatKain>, detik: number, tiup: Parameters<typeof k.maju>[1] = null) => {
  for (let i = 0; i < detik * 60; i++) k.maju(1 / 60, tiup)
}
const bawah = (k: ReturnType<typeof buatKain>) => {
  const tepi = Array.from({ length: KOL + 1 }, (_, i) => k.pos[(BAR * (KOL + 1) + i) * 3 + 1])
  return [Math.min(...tepi), Math.max(...tepi)]
}

test('kain jatuh terurai setinggi fotonya lalu diam di sana', () => {
  const k = buatKain(KOL, BAR, 400, 600)
  assert.ok(bawah(k)[0] > -40, 'mulai terlipat')
  jalan(k, 6)
  const [min, max] = bawah(k)
  assert.ok(min > -690 && max < -540, `tepi bawah ${min} sampai ${max}`)
})

test('tiupan sekencang apa pun tidak merusak kain, dan jepit tidak bergeser', () => {
  const k = buatKain(KOL, BAR, 400, 600)
  jalan(k, 2)
  jalan(k, 1, { x: 200, y: -300, vx: 6000, vy: -4000 })
  assert.ok(k.pos.every((v) => Number.isFinite(v) && Math.abs(v) < 1500))
  jalan(k, 6)
  const [min, max] = bawah(k)
  assert.ok(min > -690 && max < -540, `kembali ke ${min} sampai ${max}`)
  assert.deepEqual([k.pos[0], k.pos[1], k.pos[KOL * 3], k.pos[KOL * 3 + 1]], [0, 0, 400, 0])
})
