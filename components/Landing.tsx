'use client'

import gsap from 'gsap'
import { useEffect, useRef, type CSSProperties } from 'react'
import { projek, situs } from '@/data/projek'
import { geo, hit, mod, wrap } from '@/lib/geo'
import { S, pembukaan, portrait, saatTerbuka, setPos, sibuk, siapkan, tenang, useStage, wake } from '@/lib/stage'
import { buatSwipe } from '@/lib/swipe'
import { Foto } from './Foto'
import { Tautan } from './Tautan'

const N = projek.length
const TINTA = { gelap: '#1b1c1a', terang: '#fbfbfa' }
const NAMA = `${situs.depan} ${situs.belakang}`

// Tiap huruf punya dua salinan: warna untuk foto yang pergi dan untuk foto yang datang. --x letaknya, 0 kiri sampai 1 kanan.
const huruf = (teks: string) =>
  [...teks].map((h, i) => (
    <b key={i} style={{ '--x': i / (teks.length - 1) } as CSSProperties}>
      <i>{h}</i>
      <i>{h}</i>
    </b>
  ))

export function Landing() {
  const ref = useRef<HTMLElement>(null)
  const geser = useRef<ReturnType<typeof buatSwipe>>(null)
  const { mode, aktif } = useStage()

  useEffect(() => {
    if (mode === 'tunggu') return
    // Tulisan mobile masuk bersama foto: saat layar mulai terbuka atau saat balok transisi membuka.
    void Promise.all([mode === 'gl' && pembukaan(), saatTerbuka()]).then(() => ref.current?.setAttribute('data-terbuka', ''))
  }, [mode])

  useEffect(() => {
    const el = ref.current!
    const ukuran = () => geo(el.clientWidth, el.clientHeight, portrait())
    let hover: number | null = null

    // Tulisan mobile mengikuti geseran: --maju adalah perjalanan dari foto kiri ke foto kanannya.
    const tulis = (pos: number) => {
      const kiri = projek[mod(Math.floor(pos), N)].closeup
      const kanan = projek[mod(Math.ceil(pos), N)].closeup
      el.style.setProperty('--maju', String(pos - Math.floor(pos)))
      el.style.setProperty('--atas-a', TINTA[kiri.teks])
      el.style.setProperty('--atas-b', TINTA[kanan.teks])
      el.style.setProperty('--bawah-a', TINTA[kiri.teksBawah])
      el.style.setProperty('--bawah-b', TINTA[kanan.teksBawah])
    }
    tulis(S.pos)

    const swipe = buatSwipe(el, {
      get: () => S.pos,
      set: (pos) => {
        setPos(pos)
        tulis(pos)
      },
      langkah: () => {
        const g = ukuran()
        return (((g.W + g.gap) / g.d0) * el.clientWidth) / 2
      },
      durasi: () => 1.3,
      sentuh: () => void jam.restart(true),
      // Memuat tekstur setelah foto diam, supaya geserannya tidak tersendat.
      diam: () => muatUlang(),
    })
    geser.current = swipe

    // Enam detik tanpa sentuhan: pindah pelan ke foto berikutnya.
    const jam = gsap.delayedCall(6, () => {
      const fokus = el.querySelector(':focus-visible')
      const terlihat = !document.hidden && el.getBoundingClientRect().bottom > innerHeight / 2
      if (hover === null && !fokus && terlihat && !sibuk() && !tenang()) swipe.ke(1, 2.4)
      jam.restart(true)
    })

    const zoom = (i: number | null, v: number) => {
      if (i !== null) gsap.to(S.zoom, { [i]: v, duration: 0.9, ease: 'power2.out', onUpdate: wake })
    }
    const arahkan = (i: number | null) => {
      if (i === hover) return
      zoom(hover, 1)
      zoom(i, 1.03)
      if (hover !== null) jam.restart(true)
      hover = i
      el.style.cursor = i === null ? '' : 'pointer'
    }
    const diBawah = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      return hit(ukuran(), r.width, r.height, e.clientX - r.x, e.clientY - r.y)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || sibuk()) return
      const d = diBawah(e)
      arahkan(d === null ? null : mod(Math.round(S.pos) + d, N))
    }
    const leave = () => arahkan(null)
    // Klik pada foto yang mengintip membawanya ke tengah.
    const click = (e: MouseEvent) => {
      const d = diBawah(e)
      if (d && !sibuk()) swipe.ke(Math.sign(d))
    }
    const putar = matchMedia('(orientation: portrait)')
    const muatUlang = () => void siapkan(mod(Math.round(S.pos), N))
    putar.addEventListener('change', muatUlang)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('click', click)
    return () => {
      arahkan(null)
      putar.removeEventListener('change', muatUlang)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('click', click)
      jam.kill()
      swipe.lepas()
    }
  }, [])

  return (
    <main ref={ref} className="landing">
      <style>{`:root{--warna:${projek[aktif].warna};--teks-atas:${TINTA[projek[aktif].closeup.teks]}}`}</style>
      <h1 className="sr">
        {situs.depan} {situs.belakang}
      </h1>
      <ul>
        {projek.map((p, i) => (
          <li key={p.slug} data-aktif={i === aktif || undefined}>
            <Tautan
              href={`/projek/${p.slug}`}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible') && i !== aktif) geser.current?.ke(wrap(i - aktif, N))
              }}
            >
              {mode === 'datar' ? (
                <Foto foto={p.layar} tegak={p.closeup} sizes="100vw" utama={i === aktif} />
              ) : (
                <span className="sr">{p.layar.alt}</span>
              )}
            </Tautan>
          </li>
        ))}
      </ul>
      <div className="landing-nama" aria-hidden>
        {huruf(NAMA)}
      </div>
      <div className="landing-geser" aria-hidden>
        {huruf(situs.geser)}
      </div>
    </main>
  )
}
