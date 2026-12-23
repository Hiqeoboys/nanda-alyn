'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, type CSSProperties } from 'react'
import { situs, tentang } from '@/data/projek'
import { UKURAN, saatTerbuka, useStage } from '@/lib/stage'
import { amati } from '@/lib/swipe'
import { Benang } from './Benang'
import { Foto } from './Foto'
import { NamaBesar, ukuranNama } from './NamaBesar'

const Kain = dynamic(() => import('./Kain'), { ssr: false })

export function Tentang() {
  const ref = useRef<HTMLElement>(null)
  const tempat = useRef<HTMLDivElement>(null)
  const { mode } = useStage()

  // Letak kain diatur CSS, simulasinya membaca dari sana.
  const letak = useCallback(() => {
    const r = tempat.current!.getBoundingClientRect()
    const s = tempat.current!.parentElement!.getBoundingClientRect()
    return new DOMRect(r.x - s.x, r.y - s.y, r.width, r.height)
  }, [])

  // Kedua nama masuk dari sisinya saat balok transisi membuka.
  useEffect(() => {
    let lepas = () => {}
    let batal = false
    void saatTerbuka().then(() => {
      if (!batal) lepas = amati([ref.current!.querySelector('h1')!], 0.3)
    })
    return () => {
      batal = true
      lepas()
    }
  }, [])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const q = gsap.utils.selector(ref)
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ikut = (trigger: Element, start: string, end: string) => ({ ease: 'none', scrollTrigger: { trigger, start, end, scrub: true } })
      const [kalimat] = q('.tentang-kalimat')
      gsap.fromTo(q('.tentang-kalimat span'), { opacity: 0.12 }, { opacity: 1, stagger: 0.4, ...ikut(kalimat, 'top 82%', 'bottom 52%') })
      for (const f of q('.cerita figure')) {
        gsap.fromTo(f, { '--buka': 0 }, { '--buka': 1, ...ikut(f, 'top 92%', 'top 38%') })
        gsap.fromTo(f.querySelector('img'), { yPercent: -7 }, { yPercent: 7, ...ikut(f, 'top bottom', 'bottom top') })
      }
      const [lebar] = q('.tentang-penutup')
      gsap.fromTo(lebar, { '--tutup': 1 }, { '--tutup': 0, ...ikut(lebar, 'top 85%', 'top 8%') })
    })
    return () => mm.revert()
  }, [])

  return (
    <main ref={ref} className="tentang">
      <Benang />
      <section className="tentang-buka" style={ukuranNama}>
        <h1 className="nama-besar">
          <NamaBesar />
        </h1>
        <div ref={tempat} className="kain" data-simpul="-3,-0.04 0,0 0.5,0.004 1,0">
          <Foto foto={tentang.potret} sizes={UKURAN.potret} utama />
        </div>
        <i className="simpul-tepi" data-simpul="0.35,0.06 0.5,0.32 0.3,0.7 -0.6,0.96" />
        {mode === 'gl' && <Kain foto={tentang.potret} tempat={letak} />}
      </section>

      <section className="tentang-kalimat" data-simpul="0.72,0.02 0.3,-0.12 0.05,0.16,4 0.045,0.6 0.06,1.02">
        <p>
          {tentang.kalimat.split(' ').map((kata, i) => (
            <span key={i}>{kata} </span>
          ))}
        </p>
      </section>

      <section className="cerita" aria-label={`Cerita ${situs.depan} ${situs.belakang}`}>
        {tentang.cerita.map((f, i) => (
          <figure key={f.src} style={{ '--r': f.rasio } as CSSProperties} data-simpul={['0.3,0.3 0.9,0.62 1.12,0.86,3.6', '0.7,0.35 0.1,0.8 -0.5,0.9,3.4', '0.2,0.2 0.8,0.55 1.5,0.7,4.6 1.7,1'][i]}>
            <div className="cerita-foto">
              <Foto foto={f} sizes="(orientation: portrait) 90vw, 54vw" />
            </div>
            <figcaption>{f.kalimat}</figcaption>
          </figure>
        ))}
      </section>

      <figure className="tentang-penutup" data-simpul="0.62,-0.14 0.5,0.1 0.5,0.6">
        <div>
          <Foto foto={tentang.penutup} sizes="100vw" />
        </div>
        <figcaption>{tentang.penutup.kalimat}</figcaption>
      </figure>
    </main>
  )
}
