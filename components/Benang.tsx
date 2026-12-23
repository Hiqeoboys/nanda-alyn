'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { buatBenang, cari, type Benang as Garis, type Titik } from '@/lib/benang'
import { saatTerbuka, useStage } from '@/lib/stage'

const NS = 'http://www.w3.org/2000/svg'
const POTONG = 90 // titik per potongan
const JARUM = 46

// Sehelai benang yang menahan kain di atas, lalu turun menjahit halaman seiring scroll.
// Jalurnya dibaca dari data-simpul: "x,y" dalam pecahan elemen, atau "x,y,r" untuk satu putaran berjari-jari r persen lebar.
export function Benang() {
  const ref = useRef<HTMLDivElement>(null)
  const jarum = useRef<SVGSVGElement>(null)
  const { mode } = useStage()

  useEffect(() => {
    if (mode === 'tunggu') return
    const el = ref.current!
    const main = el.parentElement!
    const wadah = el.querySelector('div')!
    let garis: Garis | null = null
    let potongan: { dari: number; panjang: number; garis: SVGPathElement; isi: number }[] = []
    let kini = 0 // panjang benang yang sudah ditarik

    const susun = () => {
      const m = main.getBoundingClientRect()
      const kasar: (Titik & { putar?: number })[] = []
      main.querySelectorAll<HTMLElement>('[data-simpul]').forEach((s) => {
        const r = s.getBoundingClientRect()
        for (const kata of s.dataset.simpul!.split(' ')) {
          const [x, y, putar] = kata.split(',').map(Number)
          kasar.push({ x: r.x - m.x + x * r.width, y: r.y - m.y + y * r.height, putar })
        }
      })
      // Putaran dimulai dan diakhiri searah jalannya benang.
      const simpul = kasar.flatMap((p, k): Titik[] => {
        const [a, b] = [kasar[k - 1], kasar[k + 1]]
        if (!p.putar || !a || !b) return [p]
        const j = (p.putar / 100) * m.width
        const arah = Math.atan2(b.y - a.y, b.x - a.x)
        return Array.from({ length: 11 }, (_, i) => {
          const s = arah + (i / 10) * 2 * Math.PI
          return { x: p.x + j * (Math.sin(s) - Math.sin(arah)) + (i / 10) * j * 0.5 * Math.cos(arah), y: p.y + j * (Math.cos(arah) - Math.cos(s)) + (i / 10) * j * 0.5 * Math.sin(arah) }
        })
      })
      if (simpul.length < 2) return
      const rasio = garis ? kini / garis.p.at(-1)! : 0
      garis = buatBenang(simpul)
      kini = rasio * garis.p.at(-1)!
      // Dipotong-potong, jadi hanya potongan yang sedang ditarik yang digambar ulang.
      potongan = []
      const svg: SVGSVGElement[] = []
      for (let i = 0; i < garis.t.length - 1; i += POTONG) {
        const t = garis.t.slice(i, i + POTONG + 1)
        const x = Math.min(...t.map((p) => p.x)) - 2
        const y = Math.min(...t.map((p) => p.y)) - 2
        const s = document.createElementNS(NS, 'svg')
        const path = document.createElementNS(NS, 'path')
        const panjang = garis.p[Math.min(garis.p.length - 1, i + POTONG)] - garis.p[i]
        s.setAttribute('width', String(Math.max(...t.map((p) => p.x)) - x + 2))
        s.setAttribute('height', String(Math.max(...t.map((p) => p.y)) - y + 2))
        s.style.left = `${x}px`
        s.style.top = `${y}px`
        path.setAttribute('d', 'M' + t.map((p) => `${(p.x - x).toFixed(1)} ${(p.y - y).toFixed(1)}`).join('L'))
        path.setAttribute('stroke-dasharray', `${panjang} ${panjang + 9}`)
        s.append(path)
        svg.push(s)
        potongan.push({ dari: garis.p[i], panjang, garis: path, isi: -1 })
      }
      wadah.replaceChildren(...svg)
      lukis()
    }

    const lukis = () => {
      if (!garis) return
      for (const s of potongan) {
        const isi = Math.min(s.panjang, Math.max(0, kini - s.dari))
        if (isi === s.isi) continue
        s.isi = isi
        // Ujung potongan yang belum mulai disembunyikan penuh, tanpa titik sisa.
        s.garis.style.strokeDashoffset = String(isi ? s.panjang - isi : s.panjang + 4)
      }
      if (!jarum.current) return // mode datar, atau halaman sedang ditutup
      const i = cari(garis.p, kini)
      const a = garis.t[Math.max(0, i - 3)]
      const b = garis.t[Math.min(garis.t.length - 1, i + 3)]
      const c = garis.t[i]
      const d = garis.t[Math.min(garis.t.length - 1, i + 1)]
      const u = (kini - garis.p[i]) / ((garis.p[i + 1] ?? kini + 1) - garis.p[i])
      jarum.current.style.transform = `translate(${c.x + (d.x - c.x) * u}px, ${c.y + (d.y - c.y) * u}px) rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)`
    }

    const tarik = (_: number, delta: number) => {
      if (!garis) return
      const atas = main.getBoundingClientRect().top
      const tujuan = garis.p[cari(garis.y, innerHeight * 0.66 - atas)]
      const sisa = tujuan - kini
      if (Math.abs(sisa) < 0.4) return
      const dt = Math.min(delta, 50) / 1000
      const laju = Math.max(1500, Math.abs(sisa) * 2.2) // pembukaan ditarik tenang, scroll cepat tetap terkejar
      kini += Math.sign(sisa) * Math.min(Math.abs(sisa) * (1 - Math.exp(-dt * 7)), laju * dt)
      lukis()
    }

    const ro = new ResizeObserver(() => {
      if (mode === 'datar') kini = Infinity
      susun()
      if (mode !== 'datar' || !garis) return
      kini = garis.p.at(-1)!
      lukis()
    })
    ro.observe(main)
    let batal = false
    if (mode === 'gl') void saatTerbuka().then(() => batal || gsap.ticker.add(tarik))
    return () => {
      batal = true
      ro.disconnect()
      gsap.ticker.remove(tarik)
      wadah.replaceChildren()
    }
  }, [mode])

  return (
    <div ref={ref} className="benang" aria-hidden>
      <div />
      {mode === 'gl' && (
        <svg ref={jarum} className="jarum" width={JARUM} height="8" viewBox={`0 0 ${JARUM} 8`}>
          <path d={`M1 4C1 2.4 3 2 6 2L${JARUM} 4L6 6C3 6 1 5.6 1 4ZM4 4L10 4`} />
        </svg>
      )}
    </div>
  )
}
