'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { fotoFooter, situs, tentang as isiTentang } from '@/data/projek'
import { UKURAN, ambilGambar, fotoLayar, useStage } from '@/lib/stage'
import { amati } from '@/lib/swipe'
import { Foto } from './Foto'
import { NamaBesar, ukuranNama } from './NamaBesar'
import { Tautan } from './Tautan'

const TINTA = { gelap: 'var(--tinta)', terang: 'var(--dasar)' }
const BALIK = { gelap: 'var(--dasar)', terang: 'var(--tinta)' }

// Seluruh foto footer, termasuk area nama di atasnya, adalah tautan ke landing.
export function Footer({ tentang = true }: { tentang?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const nama = useRef<HTMLDivElement>(null)
  const { mode, aktif } = useStage()

  useEffect(() => amati([nama.current!], 0.3), [])

  // Foto pertama dari kedua tujuan dimuat sebelum footer terlihat, jadi balok tidak perlu menunggu.
  useEffect(() => {
    if (mode !== 'gl') return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        void ambilGambar(fotoLayar(aktif), UKURAN.layar).catch(() => {})
        void ambilGambar(isiTentang.potret, UKURAN.potret).catch(() => {})
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [mode, aktif])

  const warna = {
    '--teks': TINTA[fotoFooter.teks],
    '--balik': BALIK[fotoFooter.teks],
    '--teks-bawah': TINTA[fotoFooter.teksBawah],
    '--balik-bawah': BALIK[fotoFooter.teksBawah],
  } as CSSProperties

  return (
    <footer ref={ref} className="kaki" style={warna}>
      <Tautan href="/" className="kaki-foto" aria-label={`${situs.depan} ${situs.belakang}, halaman awal`}>
        <Foto foto={fotoFooter} sizes="(orientation: portrait) 130svh, 100vw" />
      </Tautan>
      <div ref={nama} className="nama-besar" style={ukuranNama}>
        <NamaBesar />
      </div>
      <div className="kaki-isi">
        <p>{situs.tentang}</p>
        <div className="kaki-tombol">
          {tentang && (
            <Tautan href="/tentang">
              <span>About me</span>
            </Tautan>
          )}
          <a href={`mailto:${situs.email}`}>
            <span>Email</span>
          </a>
          <a href={situs.linkedin} target="_blank" rel="noopener noreferrer">
            <span>LinkedIn</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
