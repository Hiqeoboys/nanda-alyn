import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { sibuk, tenang } from './stage'

gsap.registerPlugin(CustomEase)
CustomEase.create('lambat', '0.76, 0, 0.24, 1')

type Opsi = {
  get(): number
  set(pos: number): void
  langkah(): number // jarak piksel antara dua foto
  durasi(): number // perpindahan lewat tombol atau klik
  sentuh?(): void // setiap kali pengunjung menyentuh galeri
  diam?(): void // galeri berhenti di satu foto
}

// Drag, swipe, trackpad horizontal, dan tombol panah untuk galeri landing maupun pose.
// Gerak vertikal tidak pernah diambil: touch-action: pan-y di CSS, dan roda vertikal dibiarkan lewat.
export function buatSwipe(el: HTMLElement, o: Opsi) {
  let tween: gsap.core.Tween | undefined // ada hanya selama galeri bergerak sendiri
  let tujuan = Math.round(o.get())
  let tekan: null | { id: number; x: number; y: number; pos: number; geser: boolean; t: number; v: number } = null
  let baruGeser = false
  let roda = 0

  const henti = () => {
    tween?.kill()
    tween = undefined
  }
  const gerak = (durasi: number, ease: string, pos: (waktu: number, rasio: number) => number) => {
    henti()
    const akhir = tujuan
    const selesai = () => {
      tween = undefined
      o.set(akhir)
      o.diam?.()
    }
    if (tenang()) return selesai()
    const p = { t: 0 }
    tween = gsap.to(p, { t: 1, duration: durasi, ease, onUpdate: () => o.set(pos(tween!.time(), p.t)), onComplete: selesai })
  }

  const ke = (n: number, durasi = o.durasi()) => {
    tujuan = (tween ? tujuan : Math.round(o.get())) + n
    const dari = o.get()
    const akhir = tujuan
    gerak(durasi, 'lambat', (_, r) => dari + (akhir - dari) * r)
  }

  // Lepas dengan kecepatan v (foto per detik): pegas teredam kritis, jadi ada inersia tanpa pantulan.
  const lepas = (v: number) => {
    const dari = o.get()
    // Jentikan atau geseran seperempat foto sudah cukup untuk pindah satu foto, tidak lebih.
    const dorong = Math.abs(v) > 1 ? gsap.utils.clamp(-0.49, 0.49, v * 0.25) : 0.25 * Math.sign(dari - tujuan)
    tujuan = Math.round(dari + dorong)
    const akhir = tujuan
    const w = 5.5
    const d = dari - akhir
    const v0 = d > 0 ? Math.max(v, -w * d) : Math.min(v, -w * d)
    gerak(10 / w, 'none', (t) => akhir + (d + (v0 + w * d) * t) * Math.exp(-w * t))
  }

  const down = (e: PointerEvent) => {
    baruGeser = false
    if (sibuk() || e.button || !e.isPrimary) return
    o.sentuh?.()
    tekan = { id: e.pointerId, x: e.clientX, y: e.clientY, pos: 0, geser: false, t: e.timeStamp, v: 0 }
  }
  const move = (e: PointerEvent) => {
    if (!tekan || e.pointerId !== tekan.id) return
    if (sibuk()) return void (tekan = null)
    const dx = e.clientX - tekan.x
    if (!tekan.geser) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - tekan.y)) return
      henti()
      el.setPointerCapture(e.pointerId)
      Object.assign(tekan, { geser: true, x: e.clientX, pos: o.get(), t: e.timeStamp })
      return
    }
    o.sentuh?.()
    const pos = tekan.pos - dx / o.langkah()
    const dt = Math.max(1, e.timeStamp - tekan.t) / 1000
    tekan.v += ((pos - o.get()) / dt - tekan.v) * Math.min(1, dt / 0.05)
    tekan.t = e.timeStamp
    o.set(pos)
  }
  const up = (e: PointerEvent) => {
    if (!tekan || e.pointerId !== tekan.id) return
    const { geser, v, t } = tekan
    tekan = null
    if (!geser) return
    baruGeser = true
    lepas(e.timeStamp - t > 80 ? 0 : v)
  }
  // Klik yang menutup sebuah drag tidak boleh membuka tautan.
  const click = (e: MouseEvent) => {
    if (!baruGeser) return
    baruGeser = false
    e.preventDefault()
    e.stopPropagation()
  }
  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    e.preventDefault()
    if (sibuk()) return
    o.sentuh?.()
    henti()
    const d = (e.deltaX * (e.deltaMode ? 16 : 1)) / o.langkah()
    o.set(o.get() + d)
    clearTimeout(roda)
    roda = window.setTimeout(() => lepas(gsap.utils.clamp(-1.4, 1.4, d * 60)), 90)
  }
  const key = (e: KeyboardEvent) => {
    const arah = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!arah || sibuk() || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    const r = el.getBoundingClientRect()
    if (r.top + r.height / 2 < 0 || r.top + r.height / 2 > innerHeight) return
    e.preventDefault()
    o.sentuh?.()
    ke(arah)
  }
  const tahan = (e: Event) => e.preventDefault()

  const ac = new AbortController()
  const { signal } = ac
  el.addEventListener('pointerdown', down, { signal })
  el.addEventListener('pointermove', move, { signal })
  el.addEventListener('pointerup', up, { signal })
  el.addEventListener('pointercancel', up, { signal })
  el.addEventListener('click', click, { signal, capture: true })
  el.addEventListener('wheel', wheel, { signal, passive: false })
  el.addEventListener('dragstart', tahan, { signal })
  window.addEventListener('keydown', key, { signal })

  return {
    ke,
    henti,
    lepas: () => {
      ac.abort()
      clearTimeout(roda)
      henti()
    },
  }
}

// Menandai elemen dengan data-tampak saat pertama kali masuk layar.
export function amati(els: Iterable<Element>, threshold: number) {
  const io = new IntersectionObserver(
    (list) =>
      list.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.setAttribute('data-tampak', '')
        io.unobserve(e.target)
      }),
    { threshold },
  )
  for (const el of els) io.observe(el)
  return () => io.disconnect()
}
