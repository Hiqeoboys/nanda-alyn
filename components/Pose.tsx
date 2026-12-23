'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Projek } from '@/data/projek'
import { mod, wrap } from '@/lib/geo'
import { UKURAN, portrait, tenang } from '@/lib/stage'
import { buatSwipe } from '@/lib/swipe'
import { Foto } from './Foto'

// Posisi satu foto terhadap tengah: --o selisih, --c selisih terbatas, --a jarak terbatas.
const letak = (o: number) => ({
  '--o': o,
  '--c': Math.max(-1, Math.min(1, o)),
  '--a': Math.min(1, Math.abs(o)),
})

export function Pose({ projek: p }: { projek: Projek }) {
  const ref = useRef<HTMLDivElement>(null)
  const [aktif, setAktif] = useState(0)
  const foto = [p.detail, ...p.pose]
  const n = foto.length

  useEffect(() => {
    const el = ref.current!
    const bingkai = [...el.children] as HTMLElement[]
    let pos = 0

    const set = (baru: number) => {
      pos = baru
      bingkai.forEach((b, i) => {
        for (const [k, v] of Object.entries(letak(wrap(i - pos, n)))) b.style.setProperty(k, String(v))
      })
      setAktif(mod(Math.round(pos), n))
    }
    const swipe = buatSwipe(el, {
      get: () => pos,
      set,
      langkah: () => bingkai[0].offsetWidth + innerWidth * (portrait() ? 0.03 : 0.02),
      durasi: () => (Math.min(innerWidth, innerHeight) < 600 ? 0.7 : 1.1),
      diam: () => {
        if (tenang()) el.animate({ opacity: [0, 1] }, 250)
      },
    })
    const click = (e: MouseEvent) => {
      const i = bingkai.findIndex((b) => b.contains(e.target as Node))
      const d = i < 0 ? 0 : Math.round(wrap(i - pos, n))
      if (d) swipe.ke(d)
    }
    el.addEventListener('click', click)
    return () => {
      el.removeEventListener('click', click)
      swipe.lepas()
    }
  }, [n])

  return (
    <section className="pose">
      <div ref={ref} className="pose-jalur" role="group" aria-roledescription="galeri" aria-label={`Pose ${p.nama}. Gunakan tombol panah kiri dan kanan.`} tabIndex={0}>
        {foto.map((f, i) => (
          <div key={f.src} className="bingkai" data-aktif={i === aktif || undefined} style={letak(wrap(i, n)) as CSSProperties}>
            <Foto foto={f} tegak={i ? f : p.fullbody} sizes={UKURAN.utama} utama={i < 2 || i === n - 1} />
          </div>
        ))}
      </div>
      <div className="pose-teks">
        <h1>{p.nama}</h1>
        <p>{p.kalimat}</p>
      </div>
    </section>
  )
}
