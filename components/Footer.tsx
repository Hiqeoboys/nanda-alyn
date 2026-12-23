'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { situs, tentang as isiTentang, type Projek } from '@/data/projek'
import { UKURAN, ambilGambar, fotoPose, useStage } from '@/lib/stage'
import { amati } from '@/lib/swipe'
import { Foto } from './Foto'
import { NamaBesar, ukuranNama } from './NamaBesar'
import { Tautan } from './Tautan'

const TINTA = { gelap: 'var(--tinta)', terang: 'var(--dasar)' }
const BALIK = { gelap: 'var(--dasar)', terang: 'var(--tinta)' }

// Latar footer adalah foto projek berikutnya. Mengetuknya membuka projek itu.
export function Footer({ projek: p, indeks, tentang = true }: { projek: Projek; indeks: number; tentang?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const nama = useRef<HTMLAnchorElement>(null)
  const { mode } = useStage()

  useEffect(() => amati([nama.current!], 0.3), [])

  // Foto pertama dari kedua tujuan dimuat sebelum footer terlihat, jadi balok tidak perlu menunggu.
  useEffect(() => {
    if (mode !== 'gl') return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        void ambilGambar(fotoPose(indeks, 0), UKURAN.utama).catch(() => {})
        void ambilGambar(isiTentang.potret, UKURAN.potret).catch(() => {})
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [mode, indeks])

  const warna = {
    '--teks': TINTA[p.layar.teks],
    '--balik': BALIK[p.layar.teks],
    '--teks-tegak': TINTA[p.closeup.teks],
    '--teks-bawah': TINTA[p.closeup.teksBawah],
    '--balik-bawah': BALIK[p.closeup.teksBawah],
  } as CSSProperties

  return (
    <footer ref={ref} className="kaki" style={warna}>
      <Tautan href={`/projek/${p.slug}`} className="kaki-foto">
        <Foto foto={p.layar} tegak={p.closeup} sizes={UKURAN.layar} />
      </Tautan>
      <Tautan ref={nama} href="/" className="nama-besar" style={ukuranNama} aria-label={`${situs.depan} ${situs.belakang}, halaman awal`}>
        <NamaBesar />
      </Tautan>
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
