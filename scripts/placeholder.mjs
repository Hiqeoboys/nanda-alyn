// Mengisi foto yang belum ada dengan placeholder abu-abu terang. Foto yang sudah ada tidak pernah ditimpa.
import { existsSync } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { fotoFooter, projek, tentang } from '../data/projek.ts'

const PUBLIC = join(import.meta.dirname, '..', 'public')
const KAIN = '#cfcfcc'
const KULIT = '#d9d9d6'

// Sosok berdiri setinggi 1 satuan, berpusat di x = 0.
const sosok = (i) => {
  const hem = [0.11, 0.2, 0.27, 0.15, 0.23][i]
  const kaki = [0.6, 0.9, 0.78, 0.7, 0.84][i]
  return `<g fill="${KULIT}">
    <ellipse cy=".065" rx=".043" ry=".06"/><path d="M-.02 .1h.04v.08h-.04z"/>
    <path d="M-.1 .19C-.13 .3-.14 .4-.135 .5l.022 0C-.11 .4-.1 .33-.075 .24zM.1 .19C.13 .3 .14 .4 .135 .5l-.022 0C.11 .4 .1 .33 .075 .24z"/>
    <path d="M-.06 .55h.045l-.004 .42h-.035zM.06 .55h-.045l.004 .42h.035zM-.062 .965h.045v.03h-.055zM.062 .965h-.045v.03h.055z"/></g>
    <path fill="${KAIN}" d="M-.045 .155C-.07 .165-.1 .17-.105 .2L-.085 .27C-.075 .32-.06 .35-.058 .385C-.07 .45-${hem} ${kaki - 0.1}-${hem} ${kaki}Q0 ${kaki + 0.03} ${hem} ${kaki}C${hem} ${kaki - 0.1} .07 .45 .058 .385C.06 .35 .075 .32 .085 .27L.105 .2C.1 .17 .07 .165 .045 .155Q0 .2-.045 .155z"/>`
}

// Menaruh sosok: x dan y puncak kepala dalam pecahan bingkai, t tinggi tubuh dalam pecahan tinggi bingkai.
const taruh = (i, w, h, x, y, t, putar = 0) =>
  `<g transform="translate(${x * w} ${y * h}) rotate(${putar}) scale(${t * h})">${sosok(i)}</g>`

const garis = 'fill="none" stroke="#c4c4c1" stroke-width="6"'
const proses = (i, w, h) => [
  `<g ${garis}><path d="M${w * 0.2} ${h * 0.12}h${w * 0.6}v${h * 0.76}h${-w * 0.6}z"/></g>${taruh(i, w, h, 0.5, 0.2, 0.6)}`,
  [0, 1, 2].map((k) => `<path fill="${['#d6d6d3', '#cfcfcc', '#c8c8c5'][k]}" d="M${w * (0.16 + k * 0.2)} ${h * (0.16 + k * 0.1)}h${w * 0.3}v${h * 0.5}h${-w * 0.3}z"/>`).join(''),
  `<g ${garis}><path d="M${w * 0.14} ${h * 0.2}h${w * 0.24}l${w * 0.05} ${h * 0.6}h${-w * 0.34}zM${w * 0.56} ${h * 0.2}q${w * 0.14} ${h * 0.16} ${w * 0.28} 0v${h * 0.6}h${-w * 0.28}z"/></g>`,
  `<path fill="${KAIN}" d="M0 ${h * 0.3}L${w * 0.62} ${h * 0.42}L0 ${h * 0.56}zM${w} ${h * 0.22}L${w * 0.68} ${h * 0.42}L${w} ${h * 0.68}z"/>`,
  `<path fill="${KAIN}" d="M0 ${h * 0.5}Q${w * 0.5} ${h * 0.36} ${w} ${h * 0.54}V${h}H0z"/><path ${garis} stroke-dasharray="40 26" d="M0 ${h * 0.6}Q${w * 0.5} ${h * 0.46} ${w} ${h * 0.64}"/>`,
  taruh(i, w, h, 0.5, 0.1, 1.5),
  taruh(i, w, h, 0.5, 0.08, 0.84),
]

const tugas = []
const buat = (foto, lebar, isi) => {
  const file = join(PUBLIC, foto.src)
  if (existsSync(file)) return
  const w = lebar
  const h = Math.round(lebar / foto.rasio)
  tugas.push(async () => {
    await mkdir(dirname(file), { recursive: true })
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${isi(w, h)}</svg>`
    await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile(file)
  })
}

projek.forEach((p, i) => {
  const latar = ['#e8e8e6', '#e4e4e2', '#eaeae8', '#e2e2e0', '#e6e6e4'][i]
  const dasar = (isi) => (w, h) => `<rect width="100%" height="100%" fill="${latar}"/>${isi(w, h)}`
  const model = (...a) => dasar((w, h) => taruh(i, w, h, ...a))
  buat(p.layar, 2880, model(0.5, 0.12, 1.7))
  buat(p.closeup, 1600, model(0.5, 0.14, 1.7))
  buat(p.detail, 2400, model(0.5, 0.1, 1.9))
  buat(p.fullbody, 1400, model(0.5, 0.08, 0.84))
  const pose = [[0.42, 0.1, 1.1, 3], [0.6, 0.08, 1.5, -4], [0.5, 0.06, 0.9, 0], [0.36, 0.12, 1.9, 2]]
  p.pose.forEach((f, k) => buat(f, 1600, model(...pose[k])))
  p.proses.forEach((f, k) => buat(f, f.rasio > 1 ? 1800 : 1400, dasar((w, h) => proses(i, w, h)[k])))
})

for (const f of [fotoFooter, tentang.potret, ...tentang.cerita, tentang.penutup])
  buat(f, f.rasio > 1 ? 2400 : 1500, (w, h) => `<rect width="100%" height="100%" fill="#e8e8e6"/>${taruh(0, w, h, 0.5, 0.12, 1.6)}`)

// Next.js menyimpan hasil konversi per alamat. Tanpa ini, foto yang ditimpa dengan nama sama tetap tampil versi lamanya.
await rm(join(import.meta.dirname, '..', '.next', 'cache', 'images'), { recursive: true, force: true })

await Promise.all(tugas.map((t) => t()))
if (tugas.length) console.log(`${tugas.length} placeholder dibuat`)
