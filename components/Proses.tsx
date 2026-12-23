'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, type CSSProperties } from 'react'
import type { Projek } from '@/data/projek'
import { amati } from '@/lib/swipe'
import { Foto } from './Foto'

export function Proses({ projek: p }: { projek: Projek }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => amati(ref.current!.querySelectorAll('li'), 0.12), [])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const el = ref.current!
    const jalur = el.querySelector('ol')!
    const mm = gsap.matchMedia()
    // Dikunci dengan position: sticky, jadi GSAP tidak memindahkan elemen milik React.
    mm.add('(orientation: landscape) and (prefers-reduced-motion: no-preference)', () => {
      el.dataset.kunci = ''
      const jarak = () => Math.max(0, jalur.scrollWidth - el.clientWidth)
      const tinggi = () => (el.style.height = `calc(100svh + ${jarak()}px)`)
      tinggi()
      ScrollTrigger.addEventListener('refreshInit', tinggi)
      gsap.to(jalur, {
        x: () => -jarak(),
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      })
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', tinggi)
        delete el.dataset.kunci
        el.style.height = ''
      }
    })
    // Portrait: foto tersusun ke bawah dan terbuka dari kiri ke kanan seiring scroll.
    mm.add('(orientation: portrait) and (prefers-reduced-motion: no-preference)', () => {
      el.querySelectorAll('li').forEach((li) => {
        gsap.fromTo(li, { '--buka': 0 }, { '--buka': 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 90%', end: 'top 34%', scrub: true } })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={ref} className="proses" aria-label={`Proses pembuatan ${p.nama}`}>
      <div className="proses-layar">
        <ol>
          {p.proses.map((f) => (
            <li key={f.src} style={{ '--r': f.rasio } as CSSProperties}>
              <figure>
                <div className="proses-foto">
                  <Foto foto={f} sizes="(orientation: portrait) 100vw, 70vh" />
                </div>
                <figcaption>{f.kalimat}</figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
