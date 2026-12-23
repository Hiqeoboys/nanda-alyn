'use client'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { cocok, halaman, setKeAtas, setMode, sibuk, tenang, useStage } from '@/lib/stage'

const Scene = dynamic(() => import('./Scene'), { ssr: false })

const adaWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

// Tinggal di root layout: kanvas, smooth scroll, dan tombol kembali tetap hidup saat halaman berganti.
export function Stage() {
  const path = usePathname()
  const { mode } = useStage()
  const ukur = useRef<HTMLDivElement>(null)
  const svh = useCallback(() => ukur.current?.offsetHeight || innerHeight, [])

  useLayoutEffect(() => halaman(path), [path])

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const bisa = adaWebGL()
    const pilih = () => setMode(bisa && !mq.matches ? 'gl' : 'datar')
    pilih()
    mq.addEventListener('change', pilih)
    return () => mq.removeEventListener('change', pilih)
  }, [])

  useEffect(() => {
    if (mode !== 'gl') return
    history.scrollRestoration = 'manual'
    const kunci = (e: Event) => {
      if (!sibuk()) return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    window.addEventListener('wheel', kunci, { passive: false, capture: true })
    window.addEventListener('touchmove', kunci, { passive: false, capture: true })
    return () => {
      history.scrollRestoration = 'auto'
      window.removeEventListener('wheel', kunci, true)
      window.removeEventListener('touchmove', kunci, true)
    }
  }, [mode])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    gsap.ticker.lagSmoothing(80, 33) // frame yang terlambat tidak membuat gerakan melompat
    if (tenang() || !cocok('(hover: hover) and (pointer: fine)')) return
    const lenis = new Lenis({ anchors: true, lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    setKeAtas(() => lenis.scrollTo(0, { immediate: true, force: true }))
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      setKeAtas(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    }
  }, [])

  return (
    <>
      <div className="panggung" data-landing={path === '/' || undefined} aria-hidden>
        <div ref={ukur} className="svh" />
        {mode === 'gl' && <Scene svh={svh} />}
      </div>
      <div className="tirai" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    </>
  )
}
