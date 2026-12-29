import { situs, tentang } from '@/data/projek'
import { OG_SIZE, OG_TYPE, renderOgCard } from '@/lib/og'
import { namaSitus } from '@/lib/seo'

export const alt = `Tentang ${namaSitus}`
export const size = OG_SIZE
export const contentType = OG_TYPE

export default function Image() {
  return renderOgCard({
    judul: 'Tentang Nanda Alyn',
    ringkas: tentang.kalimat,
    catatan: situs.peran,
    foto: tentang.potret,
  })
}
