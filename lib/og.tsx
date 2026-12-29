import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import type { Foto } from '@/data/projek'
import { situs } from '@/data/projek'
import { cover } from '@/lib/geo'
import { namaSitus } from '@/lib/seo'

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_TYPE = 'image/jpeg'

const FOTO_W = 552
const FOTO_H = 574

function tintLatar(hex?: string): string {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return '#fbfbfa'
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const mix = (v: number, dasar: number) => Math.round(dasar * 0.94 + v * 0.06)
  return `rgb(${mix(r, 251)}, ${mix(g, 251)}, ${mix(b, 250)})`
}

async function muatFotoOg(foto: Foto): Promise<string> {
  const file = join(process.cwd(), 'public', foto.src.replace(/^\/+/, ''))
  const img = sharp(file)
  const meta = await img.metadata()
  const iw = meta.width ?? FOTO_W
  const ih = meta.height ?? FOTO_H
  const [fx, fy, fw, fh] = cover(iw / ih, foto.fokus, FOTO_W / FOTO_H)
  const width = Math.max(1, Math.min(iw, Math.round(fw * iw)))
  const height = Math.max(1, Math.min(ih, Math.round(fh * ih)))
  const left = Math.max(0, Math.min(iw - width, Math.round(fx * iw)))
  const top = Math.max(0, Math.min(ih - height, Math.round(fy * ih)))
  const buf = await img.extract({ left, top, width, height }).resize(FOTO_W, FOTO_H).jpeg({ quality: 88 }).toBuffer()
  return `data:image/jpeg;base64,${buf.toString('base64')}`
}

export async function renderOgCard({
  judul,
  ringkas,
  catatan,
  foto,
  warna,
}: {
  judul: string
  ringkas: string
  catatan: string
  foto: Foto
  warna?: string
}): Promise<Response> {
  const gambar = await muatFotoOg(foto)
  const latar = tintLatar(warna)
  const ukuranJudul = judul.length > 22 ? 46 : 54

  const pngRes = new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: latar,
          color: '#1b1c1a',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            width: 620,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '54px 52px 52px 62px',
          }}
        >
          <div style={{ fontSize: 18, letterSpacing: '0.26em', color: '#1b1c1a' }}>{namaSitus}</div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: ukuranJudul, lineHeight: 1.12, letterSpacing: '-0.025em', color: '#1b1c1a' }}>
              {judul}
            </div>
            <div style={{ marginTop: 22, fontSize: 21, lineHeight: 1.48, color: '#4c4d4a' }}>{ringkas}</div>
          </div>

          <div style={{ fontSize: 17, letterSpacing: '0.04em', color: '#6b6c68' }}>{catatan || situs.peran}</div>
        </div>

        <div
          style={{
            width: 580,
            height: '100%',
            display: 'flex',
            padding: '28px 28px 28px 0',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={gambar}
            alt=""
            width={FOTO_W}
            height={FOTO_H}
            style={{ width: FOTO_W, height: FOTO_H, objectFit: 'cover' }}
          />
        </div>
      </div>
    ),
    OG_SIZE,
  )

  const png = Buffer.from(await pngRes.arrayBuffer())
  const jpeg = await sharp(png).jpeg({ quality: 86, progressive: true }).toBuffer()
  return new Response(new Uint8Array(jpeg), {
    headers: {
      'Content-Type': OG_TYPE,
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  })
}
