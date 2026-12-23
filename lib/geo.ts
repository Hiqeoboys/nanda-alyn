// Geometri layar: sisi dalam silinder berjari-jari 1, titik tengah layar di z = -1.
// FOV horizontal 90 derajat, jadi pada jarak d kamera melihat bidang selebar 2d.

export type Geo = {
  W: number // panjang busur satu panel
  gap: number
  h: number // tinggi panel
  d0: number // jarak kamera
  k: number // kelengkungan, 0 = datar
}
// Bagian foto yang tampak, dalam koordinat 0 sampai 1.
export type Crop = [x: number, y: number, w: number, h: number]

const clamp = (min: number, max: number, v: number) => Math.min(max, Math.max(min, v))

export function geo(w: number, h: number, portrait: boolean): Geo {
  const a = w / h
  if (portrait) return { W: 2, gap: 0, h: 2 / a, d0: 1, k: 0 }
  // 0.88R pada 16:9. Mengikuti rasio viewport agar layar tetap 39% di tengah dan 78% di tepi.
  const tinggi = clamp(0.66, 1.1, 1.5644 / a)
  return { W: 2.164, gap: 0.02, h: tinggi, d0: 2, k: 1 } // busur 124 derajat
}

// Padanan object-fit: cover dan object-position: fokus%.
export function cover(ratio: number, fokus: readonly [number, number], frame: number): Crop {
  const w = Math.min(1, frame / ratio)
  const h = Math.min(1, ratio / frame)
  return [(fokus[0] / 100) * (1 - w), (fokus[1] / 100) * (1 - h), w, h]
}

export const zoom = ([x, y, w, h]: Crop, z: number): Crop => [x + (w * (1 - 1 / z)) / 2, y + (h * (1 - 1 / z)) / 2, w / z, h / z]

export const mod = (i: number, n: number) => ((i % n) + n) % n
// Selisih terdekat pada lingkaran n item: panel yang keluar pandangan pindah ke sisi seberang.
export const wrap = (d: number, n: number) => mod(d + n / 2, n) - n / 2

// Panel mana di bawah titik (x, y): 0 = tengah, -1 = kiri, 1 = kanan, null = ruang kosong.
export function hit(g: Geo, w: number, h: number, x: number, y: number): number | null {
  const nx = (x - w / 2) / (w / 2)
  const s = g.k ? 2 * Math.atan(nx) : nx * g.d0
  const d = g.k ? 1 + Math.cos(s) : g.d0
  if (Math.abs(y - h / 2) > (g.h / 2 / d) * (w / 2)) return null
  const step = g.W + g.gap
  const i = Math.round(s / step)
  return Math.abs(s - i * step) <= g.W / 2 ? i : null
}
