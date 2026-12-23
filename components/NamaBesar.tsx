import { situs } from '@/data/projek'

// Nama depan di kiri dan nama belakang di kanan. Dipakai footer dan pembuka About me dengan ukuran yang sama persis.
export function NamaBesar() {
  return (
    <>
      <span>{situs.depan}</span> <span>{situs.belakang}</span>
    </>
  )
}

const a = situs.depan.length
const b = situs.belakang.length
// Ukuran huruf dihitung dari jumlah huruf. --celah = tengah ruang kosong di antara kedua nama.
export const ukuranNama = {
  '--total': a + b,
  '--panjang': Math.max(a, b),
  '--celah': 0.5 + ((a - b) * 0.339) / (a + b),
} as React.CSSProperties
