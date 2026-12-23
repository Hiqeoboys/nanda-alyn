import gsap from 'gsap'
import { getImageProps } from 'next/image'
import { useSyncExternalStore } from 'react'
import { projek, type Foto } from '@/data/projek'
import { mod } from './geo'

// Keadaan bersama layar melengkung, galeri landing, dan transisi antarhalaman.
// GSAP menulis ke S, kanvas membacanya setiap frame. Komponen React berlangganan lewat useStage.

export type Shot = { bitmap: ImageBitmap; ratio: number; fokus: readonly [number, number] }

const N = projek.length
const semua = (v: number) => Object.fromEntries(projek.map((_, i) => [i, v])) as Record<number, number>

export const S = {
  w: 1,
  h: 1, // tinggi 100svh
  full: 1, // tinggi kanvas, 100lvh
  pos: 0, // posisi galeri, satu satuan = satu foto
  open: 1, // bukaan layar
  zoom: semua(1),
  siap: semua(0),
  shots: projek.map(() => null as Shot | null),
  dirty: true,
  gpu: null as null | { upload(b: ImageBitmap): void; drop(b: ImageBitmap): void },
}
let kanvasHidup = () => {}
const kanvas = new Promise<void>((ok) => (kanvasHidup = ok))
export const sambungGpu = (gpu: NonNullable<typeof S.gpu>) => {
  S.gpu = gpu
  kanvasHidup()
}
export const wake = () => {
  S.dirty = true
}

// ---------- Langganan React

type Mode = 'tunggu' | 'gl' | 'datar'
const awalSnap = { mode: 'tunggu' as Mode, aktif: 0 }
let snap = awalSnap
const subs = new Set<() => void>()
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => void subs.delete(f)
}
export const useStage = () => useSyncExternalStore(subscribe, () => snap, () => awalSnap)
const patch = (p: Partial<typeof snap>) => {
  snap = { ...snap, ...p }
  subs.forEach((f) => f())
}

export const setMode = (mode: Mode) => {
  if (mode === snap.mode) return
  document.documentElement.dataset.mode = mode
  patch({ mode })
}
export const setPos = (pos: number) => {
  S.pos = pos
  const aktif = mod(Math.round(pos), N)
  if (aktif !== snap.aktif) patch({ aktif })
  wake()
}

export const cocok = (q: string) => matchMedia(q).matches
export const portrait = () => cocok('(orientation: portrait)')
export const tenang = () => cocok('(prefers-reduced-motion: reduce)')

// ---------- Foto

export const UKURAN = { layar: '100vw', utama: '(orientation: portrait) 78vw, 64vw', potret: '(orientation: portrait) 70vw, 28vw' }
const fotoLayar = (i: number) => (portrait() ? projek[i].closeup : projek[i].layar)
export const fotoPose = (i: number, k: number) =>
  k ? projek[i].pose[k - 1] : portrait() ? projek[i].fullbody : projek[i].detail

const cache = new Map<string, Promise<Shot>>()
const MAKS = 16

// Alamat dan sizes sama dengan <img> di halaman, jadi browser memakai file yang sama dari cache.
export async function ambilGambar(f: Foto, sizes: string) {
  const { props } = getImageProps({ src: f.src, alt: '', width: 1600, height: Math.round(1600 / f.rasio), sizes, quality: 85 })
  const img = new Image()
  img.sizes = sizes
  img.srcset = props.srcSet ?? ''
  img.src = props.src
  await img.decode()
  return img
}

export function muat(f: Foto, sizes: string): Promise<Shot> {
  const ada = cache.get(f.src)
  if (ada) {
    cache.delete(f.src)
    cache.set(f.src, ada)
    return ada
  }
  const job = (async () => {
    const pilih = await ambilGambar(f, sizes)
    // Ukuran asli gambar ber-srcset dikoreksi kerapatannya, jadi ambil ulang tanpa srcset agar pikselnya utuh.
    const img = new Image()
    img.src = pilih.currentSrc
    await img.decode()
    const bitmap = await createImageBitmap(img)
    S.gpu?.upload(bitmap)
    return { bitmap, ratio: bitmap.width / bitmap.height, fokus: f.fokus }
  })()
  cache.set(f.src, job)
  job.catch(() => cache.delete(f.src))
  if (cache.size > MAKS) buangTertua()
  return job
}

function buangTertua() {
  const [src, job] = cache.entries().next().value!
  cache.delete(src)
  job.then((s) => {
    if (S.shots.includes(s)) return void cache.set(src, job)
    S.gpu?.drop(s.bitmap)
    s.bitmap.close()
  }, () => {})
}

async function muatPanel(i: number) {
  const f = fotoLayar(i)
  const shot = await muat(f, UKURAN.layar)
  if (f !== fotoLayar(i)) return // orientasi berubah selagi memuat
  S.shots[i] = shot
  if (!S.siap[i]) gsap.to(S.siap, { [i]: 1, duration: jalan ? 0 : 0.5, onUpdate: wake })
  wake()
}

// Foto aktif dulu, lalu tetangganya. Setelah itu foto tujuan dan sisanya menyusul tanpa ditunggu.
export async function siapkan(i: number) {
  if (snap.mode !== 'gl') return
  const abaikan = () => {} // foto gagal dimuat: panelnya tetap abu-abu terang
  await muatPanel(i).catch(abaikan)
  await Promise.allSettled([muatPanel(mod(i + 1, N)), muatPanel(mod(i - 1, N))])
  void ambilGambar(fotoPose(i, 0), UKURAN.utama)
    .then(() => Promise.all([1, projek[i].pose.length].map((k) => ambilGambar(fotoPose(i, k), UKURAN.utama)))) // pose yang mengintip
    .then(() => Promise.all([muatPanel(mod(i + 2, N)), muatPanel(mod(i - 2, N))]))
    .catch(abaikan)
}

// Sekali per kunjungan: layar terbuka dari garis tipis.
export async function pembukaan() {
  const lewati = jalan || sessionStorage.getItem('dibuka')
  sessionStorage.setItem('dibuka', '1')
  if (lewati) return void siapkan(snap.aktif)
  S.open = 0
  wake()
  await Promise.all([kanvas, Promise.race([siapkan(snap.aktif), jeda(2500)])])
  if (jalan || S.open > 0) return
  gsap.fromTo(S, { open: 0.006 }, { open: 1, duration: 1.4, ease: 'lambat', onUpdate: wake })
}

// ---------- Transisi
// Balok menutup layar dari atas, halaman berganti di baliknya, lalu balok menyusut ke bawah.

const jeda = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const frame = () => new Promise<number>((r) => requestAnimationFrame(r))
const indeks = (path: string) => projek.findIndex((p) => path === `/projek/${p.slug}`)

let path = ''
let jalan = false
let giliran: { tujuan: string; pindah: () => void } | null = null // tujuan terakhir yang diminta dan belum dijalankan
let menanti: { path: string; ok: () => void } | null = null
let terbuka = Promise.resolve()

export const sibuk = () => jalan
// Selesai saat balok mulai membuka. Gerak pembuka sebuah halaman menunggu ini, supaya tidak diputar di balik balok.
export const saatTerbuka = () => terbuka

let keAtas = () => window.scrollTo({ top: 0, behavior: 'instant' })
export const setKeAtas = (f: () => void) => {
  keAtas = f
}

// Dipanggil root layout setiap kali halaman berganti, setelah isi barunya terpasang.
export function halaman(baru: string) {
  path = baru
  const i = indeks(baru)
  if (i >= 0) setPos(i)
  if (menanti?.path === baru) menanti.ok()
}
const tiba = (tujuan: string) =>
  new Promise<void>((ok) => {
    if (path === tujuan) ok()
    else menanti = { path: tujuan, ok }
  })

// Menutup berurutan dari kiri, membuka berurutan dari kanan.
async function gerakBalok(tutup: boolean) {
  const balok = [...document.querySelectorAll<HTMLElement>('.tirai i')]
  const tampak = balok.filter((b) => b.offsetWidth) // layar portrait memakai lebih sedikit balok
  if (!tutup) tampak.reverse()
  await Promise.all(
    balok.map((b) => {
      b.style.transformOrigin = tutup ? 'top' : 'bottom'
      return b.animate(
        { transform: tutup ? ['scaleY(0)', 'scaleY(1)'] : ['scaleY(1)', 'scaleY(0)'] },
        { duration: 500, delay: Math.max(0, tampak.indexOf(b)) * 50, easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)', fill: 'both' },
      ).finished
    }),
  )
}

// Halaman sudah berganti. Tunggu juga foto yang langsung terlihat, paling lama 3 detik supaya foto rusak tidak mengunci layar.
async function siap(tujuan: string) {
  await frame()
  await frame()
  const foto = [...document.querySelectorAll<HTMLImageElement>('.halaman img')].filter((img) => {
    const r = img.getBoundingClientRect()
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth
  })
  const semuaFoto = Promise.all([...foto.map((img) => img.decode().catch(() => {})), tujuan === '/' && siapkan(snap.aktif)])
  await Promise.race([semuaFoto, jeda(3000)])
  await frame()
}

export async function pergi(tujuan: string, pindah: () => void) {
  if (snap.mode !== 'gl' || (!jalan && tujuan === path)) return pindah()
  giliran = { tujuan, pindah }
  if (jalan) return menanti?.ok() // tujuan berubah di tengah jalan: yang terbaru dipakai
  jalan = true
  const { dataset } = document.documentElement
  try {
    while (giliran) {
      let buka = () => {}
      terbuka = new Promise((ok) => (buka = ok))
      dataset.tirai = ''
      await gerakBalok(true)
      while (giliran) {
        const g: NonNullable<typeof giliran> = giliran
        giliran = null
        g.pindah()
        await tiba(g.tujuan) // sengaja tanpa batas waktu: balok tidak membuka sebelum halaman berganti
        if (giliran) continue
        keAtas()
        await siap(g.tujuan)
      }
      buka()
      await gerakBalok(false)
    }
  } finally {
    document.querySelectorAll('.tirai i').forEach((b) => b.getAnimations().forEach((a) => a.cancel()))
    delete dataset.tirai
    jalan = false
  }
}

// Tombol kembali browser. popstate di window dijalankan menurut urutan pendaftaran, jadi listener ini dipasang
// saat modul dimuat, sebelum Next.js memasang miliknya. Halaman lama tetap terpasang sampai balok menutup.
if (typeof window !== 'undefined') {
  let ulang = false
  window.addEventListener('popstate', (e) => {
    if (ulang || snap.mode !== 'gl' || (!jalan && (location.pathname === path || e.hasUAVisualTransition))) return
    e.stopImmediatePropagation()
    const { state } = e
    void pergi(location.pathname, () => {
      ulang = true
      window.dispatchEvent(new PopStateEvent('popstate', { state }))
      ulang = false
    })
  })
  // Browser memulihkan halaman ini persis seperti saat ditinggalkan. Kalau waktu itu balok menutup, muat ulang.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && jalan) location.reload()
  })
}
