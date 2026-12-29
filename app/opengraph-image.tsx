import { fotoFooter, situs } from '@/data/projek'
import { OG_SIZE, OG_TYPE, renderOgCard } from '@/lib/og'
import { namaSitus } from '@/lib/seo'

export const alt = `${namaSitus} | ${situs.peran}`
export const size = OG_SIZE
export const contentType = OG_TYPE

export default function Image() {
  return renderOgCard({
    judul: situs.peran,
    ringkas: situs.deskripsi,
    catatan: 'Portofolio Pilihan Koleksi',
    foto: fotoFooter,
  })
}
