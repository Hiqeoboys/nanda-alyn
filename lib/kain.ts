// Simulasi kain: jaring titik bermassa yang dihubungkan benang, dijahitkan ke tali di setiap empat kolom tepi atas.
// Satuan piksel, y ke atas, z ke arah pengunjung. Titik asal ada di jepit kiri atas.

export type Tiup = { x: number; y: number; vx: number; vy: number } // letak dan kecepatan penunjuk, piksel per detik

const DT = 1 / 120
const GRAVITASI = 1800
const REDAM = 0.988
const ULANG = 5

export function buatKain(kolom: number, baris: number, lebar: number, tinggi: number) {
  const n = (kolom + 1) * (baris + 1)
  const pos = new Float32Array(n * 3)
  const lama = new Float32Array(n * 3)
  const jepit = new Map<number, number>(Array.from({ length: kolom / 4 + 1 }, (_, i) => [i * 4, ((i * 4) / kolom) * lebar]))
  const dx = (lebar * 1.035) / kolom // kain sedikit lebih lebar dari jarak jepit, jadi terbentuk lipatan
  const dy = tinggi / baris

  // Awalnya terlipat seperti akordeon di jepit, lalu jatuh terurai.
  for (let b = 0, i = 0; b <= baris; b++)
    for (let k = 0; k <= kolom; k++, i++) {
      pos[i * 3] = (k / kolom) * lebar
      pos[i * 3 + 1] = -b * 0.6
      pos[i * 3 + 2] = b ? (b % 2 ? 1 : -1) * dy * 0.45 + Math.sin(k * 0.7) * 4 : 0
    }
  lama.set(pos)

  // Deret datar, bukan daftar objek: bagian ini dihitung puluhan ribu kali per frame.
  const pasang: number[] = []
  const diag = Math.hypot(dx, dy)
  for (let b = 0; b <= baris; b++)
    for (let k = 0; k <= kolom; k++) {
      const i = b * (kolom + 1) + k
      if (k < kolom) pasang.push(i, i + 1, dx)
      if (b < baris) pasang.push(i, i + kolom + 1, dy)
      if (k < kolom && b < baris) pasang.push(i, i + kolom + 2, diag, i + 1, i + kolom + 1, diag)
    }
  const benang = Float64Array.from(pasang, (v, i) => (i % 3 === 2 ? v : v * 3))

  let t = 0
  let sisa = 0

  function langkah(tiup: Tiup | null, guncang: number) {
    t += DT
    const r = lebar * 0.36
    const laju = tiup ? Math.hypot(tiup.vx, tiup.vy) : 0
    for (let i = 0; i < n; i++) {
      if (jepit.has(i)) continue
      const a = i * 3
      const x = pos[a]
      const y = pos[a + 1]
      // Angin pelan yang tidak pernah berulang persis.
      const angin = 60 * Math.sin(t * 1.1 + x * 0.011) + 44 * Math.sin(t * 0.63 + y * 0.009 + 1.3)
      let gx = 0
      let gy = 0
      let gz = 0
      if (tiup) {
        const d = ((x - tiup.x) ** 2 + (y - tiup.y) ** 2) / (r * r)
        if (d < 1) {
          const f = (1 - d) ** 2 * DT
          gx = tiup.vx * f * 0.1
          gy = tiup.vy * f * 0.1
          gz = -laju * f * 0.14
        }
      }
      const vx = (x - lama[a]) * REDAM + 24 * Math.sin(t * 0.5) * DT * DT + gx
      const vy = (y - lama[a + 1]) * REDAM + (guncang * (0.6 - y / tinggi) - GRAVITASI) * DT * DT + gy
      const vz = (pos[a + 2] - lama[a + 2]) * REDAM + (angin + Math.abs(guncang) * 0.25 * Math.sin(x * 0.02 + t * 7)) * DT * DT + gz
      lama[a] = x
      lama[a + 1] = y
      lama[a + 2] = pos[a + 2]
      pos[a] += vx
      pos[a + 1] += vy
      pos[a + 2] += vz
    }
    for (let u = 0; u < ULANG; u++) {
      for (let c = 0; c < benang.length; c += 3) {
        const a = benang[c]
        const b = benang[c + 1]
        const x = pos[b] - pos[a]
        const y = pos[b + 1] - pos[a + 1]
        const z = pos[b + 2] - pos[a + 2]
        const f = (1 - benang[c + 2] / (Math.sqrt(x * x + y * y + z * z) || 1)) * 0.5
        pos[a] += x * f
        pos[a + 1] += y * f
        pos[a + 2] += z * f
        pos[b] -= x * f
        pos[b + 1] -= y * f
        pos[b + 2] -= z * f
      }
      for (const [i, x] of jepit) {
        pos[i * 3] = x
        pos[i * 3 + 1] = 0
        pos[i * 3 + 2] = 0
      }
    }
  }

  return {
    pos,
    // Maju sebanyak dt detik. Tab yang lama tertidur tidak dikejar.
    maju(dt: number, tiup: Tiup | null = null, guncang = 0) {
      sisa = Math.min(sisa + dt, DT * 5)
      while (sisa >= DT) {
        langkah(tiup, guncang)
        sisa -= DT
      }
    },
  }
}
