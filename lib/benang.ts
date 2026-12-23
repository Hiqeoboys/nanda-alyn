// Garis benang yang mulus lewat sederet titik (Catmull-Rom sentripetal, jadi tidak patah saat jarak simpul berubah tajam), dalam contoh berjarak beberapa piksel.

export type Titik = { x: number; y: number }
export type Benang = {
  t: Titik[]
  p: number[] // panjang benang sampai titik ke-i
  y: number[] // titik terendah yang sudah dilewati sampai titik ke-i, tidak pernah berkurang
}

export function buatBenang(simpul: Titik[], jarak = 8): Benang {
  const t: Titik[] = []
  for (let i = 0; i < simpul.length - 1; i++) {
    const [a, b, c, d] = [simpul[Math.max(0, i - 1)], simpul[i], simpul[i + 1], simpul[Math.min(simpul.length - 1, i + 2)]]
    const n = Math.max(2, Math.ceil(Math.hypot(c.x - b.x, c.y - b.y) / jarak))
    const akar = (p: Titik, q: Titik) => Math.sqrt(Math.hypot(q.x - p.x, q.y - p.y)) || 1
    const [ab, bc, cd] = [akar(a, b), akar(b, c), akar(c, d)]
    for (let k = i ? 1 : 0; k <= n; k++) {
      const u = k / n
      const cr = (a: number, b: number, c: number, d: number) => {
        const m = c - b + bc * ((b - a) / ab - (c - a) / (ab + bc))
        const n = c - b + bc * ((d - c) / cd - (d - b) / (bc + cd))
        return b + u * (m + u * (3 * (c - b) - 2 * m - n + u * (2 * (b - c) + m + n)))
      }
      t.push({ x: cr(a.x, b.x, c.x, d.x), y: cr(a.y, b.y, c.y, d.y) })
    }
  }
  const p = [0]
  const y = [t[0].y]
  for (let i = 1; i < t.length; i++) {
    p.push(p[i - 1] + Math.hypot(t[i].x - t[i - 1].x, t[i].y - t[i - 1].y))
    y.push(Math.max(y[i - 1], t[i].y))
  }
  return { t, p, y }
}

// Indeks terakhir dengan nilai <= v pada deret yang tidak pernah turun.
export function cari(deret: number[], v: number) {
  let a = 0
  let b = deret.length - 1
  while (a < b) {
    const m = (a + b + 1) >> 1
    if (deret[m] <= v) a = m
    else b = m - 1
  }
  return a
}
