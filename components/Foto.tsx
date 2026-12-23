import { getImageProps } from 'next/image'
import type { CSSProperties } from 'react'
import type { Foto as Data } from '@/data/projek'

type Props = { foto: Data; tegak?: Data; sizes: string; utama?: boolean }

// Satu foto, dengan pilihan foto lain untuk layar portrait. Titik fokus menjaga wajah dan pakaian.
export function Foto({ foto, tegak = foto, sizes, utama }: Props) {
  const props = (f: Data) =>
    getImageProps({ src: f.src, alt: foto.alt, width: 1600, height: Math.round(1600 / f.rasio), sizes, quality: 85 }).props
  const { srcSet, ...img } = props(foto)
  const style = {
    '--fokus': `${foto.fokus[0]}% ${foto.fokus[1]}%`,
    '--fokus-tegak': `${tegak.fokus[0]}% ${tegak.fokus[1]}%`,
  } as CSSProperties
  return (
    <picture>
      {tegak !== foto && <source media="(orientation: portrait)" srcSet={props(tegak).srcSet} sizes={sizes} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...img} srcSet={srcSet} style={style} loading={utama ? 'eager' : 'lazy'} fetchPriority={utama ? 'high' : 'auto'} draggable={false} />
    </picture>
  )
}
