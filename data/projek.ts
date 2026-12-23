/*
  Semua isi situs ada di file ini.

  Foto disimpan di public/projek/[slug]/ dengan nama tetap:
  layar.jpg (2.4:1, minimal 2880px), closeup.jpg (portrait), detail.jpg (4:3),
  fullbody.jpg (1:2), pose-1.jpg sampai pose-4.jpg, proses-1.jpg sampai proses-7.jpg.
  Foto halaman About me ada di public/tentang/: potret.jpg (2:3), foto-1.jpg sampai foto-4.jpg.
  Foto footer ada di public/footer.jpg (1.3:1, minimal 2880px, model di tengah dengan ruang kosong di atasnya).
  Foto yang ada sekarang sementara, diambil dari Unsplash (lihat sumber-foto.md). Timpa dengan nama yang sama.
  Foto yang belum ada diisi placeholder abu-abu oleh "npm run foto". File yang sudah ada tidak ditimpa.

  fokus  titik yang tidak boleh terpotong, dalam persen [kiri ke kanan, atas ke bawah]
  warna  warna utama pakaian, dipakai untuk tint latar yang sangat terang
  teks   warna tulisan di bagian atas foto itu, di landing mobile dan di footer: 'gelap' atau 'terang'
  teksBawah  sama, untuk tulisan di bagian bawah foto pada layar portrait
  rasio  lebar dibagi tinggi foto proses
  Mengganti slug berarti mengganti nama foldernya juga.
*/

type Fokus = [number, number]
type Isi = { fokus: Fokus; alt: string }
type AtasFoto = Isi & { teks: 'gelap' | 'terang'; teksBawah: 'gelap' | 'terang' }
export type Foto = Isi & { src: string; rasio: number }

export const situs = {
  depan: 'NANDA',
  belakang: 'ALYN',
  geser: 'GESER',
  tentang: '[2 KALIMAT TENTANG SIAPA AKU]',
  email: 'ganti-email@example.com', // placeholder, ganti dengan alamat asli
  linkedin: 'https://www.linkedin.com/in/ganti-username', // placeholder, ganti dengan alamat profil asli
}

export const fotoFooter: Foto & AtasFoto = { src: '/footer.jpg', rasio: 1.3, teks: 'gelap', teksBawah: 'gelap', fokus: [50, 12], alt: 'Model mengayunkan kain organza hijau muda' }

// Halaman About me. Ukuran dan letak foto diatur di globals.css, urutannya mengikuti daftar ini.
export const tentang = {
  kalimat: '[PERNYATAAN: SATU ATAU DUA KALIMAT TENTANG CARA AKU MEMANDANG PAKAIAN]',
  potret: { src: '/tentang/potret.jpg', rasio: 2 / 3, fokus: [50, 45], alt: 'Potret Alyn' },
  cerita: [
    { src: '/tentang/foto-1.jpg', rasio: 1.5, fokus: [60, 40], kalimat: '[SATU KALIMAT: DARI MANA AKU MULAI]', alt: 'Alyn mengukur pola di meja studio' },
    { src: '/tentang/foto-2.jpg', rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: BAHAN YANG AKU PILIH]', alt: 'Tangan mengambil gulungan benang' },
    { src: '/tentang/foto-3.jpg', rasio: 0.75, fokus: [50, 50], kalimat: '[SATU KALIMAT: CARA AKU BEKERJA]', alt: 'Kain dijahit dengan mesin' },
  ],
  penutup: { src: '/tentang/foto-4.jpg', rasio: 16 / 9, fokus: [45, 30], kalimat: '[SATU KALIMAT: YANG INGIN AKU TINGGALKAN PADA PEMAKAINYA]', alt: 'Kain organza bergerak bersama pemakainya' },
} satisfies { kalimat: string; potret: Foto; cerita: (Foto & { kalimat: string })[]; penutup: Foto & { kalimat: string } }

const isi: {
  slug: string
  nama: string
  kalimat: string
  warna: string
  layar: Isi
  closeup: AtasFoto
  detail: Isi
  fullbody: Isi
  pose: Isi[]
  proses: (Isi & { rasio: number; kalimat: string })[]
}[] = [
    {
      slug: 'pakaian-1',
      nama: '[NAMA PAKAIAN 1]',
      kalimat: '[SATU KALIMAT TENTANG PAKAIAN 1]',
      warna: '#8f6f95',
      layar: { fokus: [48, 40], alt: 'Model mengenakan [NAMA PAKAIAN 1]' },
      closeup: { teks: 'gelap', teksBawah: 'terang', fokus: [48, 40], alt: 'Close-up model mengenakan [NAMA PAKAIAN 1]' },
      detail: { fokus: [50, 20], alt: 'Close-up [NAMA PAKAIAN 1]' },
      fullbody: { fokus: [50, 50], alt: '[NAMA PAKAIAN 1] dari kepala sampai kaki' },
      pose: [
        { fokus: [85, 30], alt: '[NAMA PAKAIAN 1], pose 1' },
        { fokus: [58, 35], alt: '[NAMA PAKAIAN 1], pose 2' },
        { fokus: [55, 20], alt: '[NAMA PAKAIAN 1], pose 3' },
        { fokus: [50, 55], alt: '[NAMA PAKAIAN 1], pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: RISET DAN SKETSA]', alt: 'Riset dan sketsa [NAMA PAKAIAN 1]' },
        { rasio: 1, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMILIHAN BAHAN]', alt: 'Pemilihan bahan [NAMA PAKAIAN 1]' },
        { rasio: 1.5, fokus: [50, 50], kalimat: '[SATU KALIMAT: POLA]', alt: 'Pola [NAMA PAKAIAN 1]' },
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMOTONGAN]', alt: 'Pemotongan [NAMA PAKAIAN 1]' },
        { rasio: 1.333, fokus: [50, 50], kalimat: '[SATU KALIMAT: JAHIT]', alt: 'Jahit [NAMA PAKAIAN 1]' },
        { rasio: 0.75, fokus: [50, 50], kalimat: '[SATU KALIMAT: FITTING]', alt: 'Fitting [NAMA PAKAIAN 1]' },
        { rasio: 0.667, fokus: [50, 50], kalimat: '[SATU KALIMAT: HASIL AKHIR]', alt: 'Hasil akhir [NAMA PAKAIAN 1]' },
      ],
    },
    {
      slug: 'pakaian-2',
      nama: '[NAMA PAKAIAN 2]',
      kalimat: '[SATU KALIMAT TENTANG PAKAIAN 2]',
      warna: '#b08a72',
      layar: { fokus: [82, 40], alt: 'Model mengenakan [NAMA PAKAIAN 2]' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [48, 40], alt: 'Close-up model mengenakan [NAMA PAKAIAN 2]' },
      detail: { fokus: [50, 0], alt: 'Close-up [NAMA PAKAIAN 2]' },
      fullbody: { fokus: [50, 50], alt: '[NAMA PAKAIAN 2] dari kepala sampai kaki' },
      pose: [
        { fokus: [52, 0], alt: '[NAMA PAKAIAN 2], pose 1' },
        { fokus: [50, 5], alt: '[NAMA PAKAIAN 2], pose 2' },
        { fokus: [30, 15], alt: '[NAMA PAKAIAN 2], pose 3' },
        { fokus: [25, 100], alt: '[NAMA PAKAIAN 2], pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: RISET DAN SKETSA]', alt: 'Riset dan sketsa [NAMA PAKAIAN 2]' },
        { rasio: 1, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMILIHAN BAHAN]', alt: 'Pemilihan bahan [NAMA PAKAIAN 2]' },
        { rasio: 1.5, fokus: [50, 50], kalimat: '[SATU KALIMAT: POLA]', alt: 'Pola [NAMA PAKAIAN 2]' },
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMOTONGAN]', alt: 'Pemotongan [NAMA PAKAIAN 2]' },
        { rasio: 1.333, fokus: [50, 50], kalimat: '[SATU KALIMAT: JAHIT]', alt: 'Jahit [NAMA PAKAIAN 2]' },
        { rasio: 0.75, fokus: [50, 50], kalimat: '[SATU KALIMAT: FITTING]', alt: 'Fitting [NAMA PAKAIAN 2]' },
        { rasio: 0.667, fokus: [50, 50], kalimat: '[SATU KALIMAT: HASIL AKHIR]', alt: 'Hasil akhir [NAMA PAKAIAN 2]' },
      ],
    },
    {
      slug: 'pakaian-3',
      nama: '[NAMA PAKAIAN 3]',
      kalimat: '[SATU KALIMAT TENTANG PAKAIAN 3]',
      warna: '#e07ab0',
      layar: { fokus: [85, 40], alt: 'Model mengenakan [NAMA PAKAIAN 3]' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [64, 40], alt: 'Close-up model mengenakan [NAMA PAKAIAN 3]' },
      detail: { fokus: [50, 25], alt: 'Close-up [NAMA PAKAIAN 3]' },
      fullbody: { fokus: [50, 50], alt: '[NAMA PAKAIAN 3] dari kepala sampai kaki' },
      pose: [
        { fokus: [50, 40], alt: '[NAMA PAKAIAN 3], pose 1' },
        { fokus: [85, 80], alt: '[NAMA PAKAIAN 3], pose 2' },
        { fokus: [50, 25], alt: '[NAMA PAKAIAN 3], pose 3' },
        { fokus: [45, 40], alt: '[NAMA PAKAIAN 3], pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: RISET DAN SKETSA]', alt: 'Riset dan sketsa [NAMA PAKAIAN 3]' },
        { rasio: 1, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMILIHAN BAHAN]', alt: 'Pemilihan bahan [NAMA PAKAIAN 3]' },
        { rasio: 1.5, fokus: [50, 50], kalimat: '[SATU KALIMAT: POLA]', alt: 'Pola [NAMA PAKAIAN 3]' },
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMOTONGAN]', alt: 'Pemotongan [NAMA PAKAIAN 3]' },
        { rasio: 1.333, fokus: [50, 50], kalimat: '[SATU KALIMAT: JAHIT]', alt: 'Jahit [NAMA PAKAIAN 3]' },
        { rasio: 0.75, fokus: [50, 50], kalimat: '[SATU KALIMAT: FITTING]', alt: 'Fitting [NAMA PAKAIAN 3]' },
        { rasio: 0.667, fokus: [50, 50], kalimat: '[SATU KALIMAT: HASIL AKHIR]', alt: 'Hasil akhir [NAMA PAKAIAN 3]' },
      ],
    },
    {
      slug: 'pakaian-4',
      nama: '[NAMA PAKAIAN 4]',
      kalimat: '[SATU KALIMAT TENTANG PAKAIAN 4]',
      warna: '#7fb2d6',
      layar: { fokus: [31, 40], alt: 'Model mengenakan [NAMA PAKAIAN 4]' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [66, 40], alt: 'Close-up model mengenakan [NAMA PAKAIAN 4]' },
      detail: { fokus: [50, 0], alt: 'Close-up [NAMA PAKAIAN 4]' },
      fullbody: { fokus: [50, 50], alt: '[NAMA PAKAIAN 4] dari kepala sampai kaki' },
      pose: [
        { fokus: [40, 3], alt: '[NAMA PAKAIAN 4], pose 1' },
        { fokus: [50, 5], alt: '[NAMA PAKAIAN 4], pose 2' },
        { fokus: [60, 5], alt: '[NAMA PAKAIAN 4], pose 3' },
        { fokus: [50, 3], alt: '[NAMA PAKAIAN 4], pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: RISET DAN SKETSA]', alt: 'Riset dan sketsa [NAMA PAKAIAN 4]' },
        { rasio: 1, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMILIHAN BAHAN]', alt: 'Pemilihan bahan [NAMA PAKAIAN 4]' },
        { rasio: 1.5, fokus: [50, 50], kalimat: '[SATU KALIMAT: POLA]', alt: 'Pola [NAMA PAKAIAN 4]' },
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMOTONGAN]', alt: 'Pemotongan [NAMA PAKAIAN 4]' },
        { rasio: 1.333, fokus: [50, 50], kalimat: '[SATU KALIMAT: JAHIT]', alt: 'Jahit [NAMA PAKAIAN 4]' },
        { rasio: 0.75, fokus: [50, 50], kalimat: '[SATU KALIMAT: FITTING]', alt: 'Fitting [NAMA PAKAIAN 4]' },
        { rasio: 0.667, fokus: [50, 50], kalimat: '[SATU KALIMAT: HASIL AKHIR]', alt: 'Hasil akhir [NAMA PAKAIAN 4]' },
      ],
    },
    {
      slug: 'pakaian-5',
      nama: '[NAMA PAKAIAN 5]',
      kalimat: '[SATU KALIMAT TENTANG PAKAIAN 5]',
      warna: '#a9b0b5',
      layar: { fokus: [25, 40], alt: 'Model mengenakan [NAMA PAKAIAN 5]' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [60, 40], alt: 'Close-up model mengenakan [NAMA PAKAIAN 5]' },
      detail: { fokus: [50, 5], alt: 'Close-up [NAMA PAKAIAN 5]' },
      fullbody: { fokus: [50, 50], alt: '[NAMA PAKAIAN 5] dari kepala sampai kaki' },
      pose: [
        { fokus: [50, 5], alt: '[NAMA PAKAIAN 5], pose 1' },
        { fokus: [45, 60], alt: '[NAMA PAKAIAN 5], pose 2' },
        { fokus: [45, 5], alt: '[NAMA PAKAIAN 5], pose 3' },
        { fokus: [50, 45], alt: '[NAMA PAKAIAN 5], pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: RISET DAN SKETSA]', alt: 'Riset dan sketsa [NAMA PAKAIAN 5]' },
        { rasio: 1, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMILIHAN BAHAN]', alt: 'Pemilihan bahan [NAMA PAKAIAN 5]' },
        { rasio: 1.5, fokus: [50, 50], kalimat: '[SATU KALIMAT: POLA]', alt: 'Pola [NAMA PAKAIAN 5]' },
        { rasio: 0.8, fokus: [50, 50], kalimat: '[SATU KALIMAT: PEMOTONGAN]', alt: 'Pemotongan [NAMA PAKAIAN 5]' },
        { rasio: 1.333, fokus: [50, 50], kalimat: '[SATU KALIMAT: JAHIT]', alt: 'Jahit [NAMA PAKAIAN 5]' },
        { rasio: 0.75, fokus: [50, 50], kalimat: '[SATU KALIMAT: FITTING]', alt: 'Fitting [NAMA PAKAIAN 5]' },
        { rasio: 0.667, fokus: [50, 50], kalimat: '[SATU KALIMAT: HASIL AKHIR]', alt: 'Hasil akhir [NAMA PAKAIAN 5]' },
      ],
    },
  ]

// Melengkapi setiap foto dengan alamat file dan rasionya.
export const projek = isi.map((p) => {
  const foto = <T extends Isi>(nama: string, rasio: number, f: T) => ({ rasio, ...f, src: `/projek/${p.slug}/${nama}.jpg` })
  return {
    ...p,
    layar: foto('layar', 2.4, p.layar),
    closeup: foto('closeup', 2 / 3, p.closeup),
    detail: foto('detail', 4 / 3, p.detail),
    fullbody: foto('fullbody', 1 / 2, p.fullbody),
    pose: p.pose.map((f, i) => foto(`pose-${i + 1}`, 4 / 5, f)),
    proses: p.proses.map((f, i) => foto(`proses-${i + 1}`, f.rasio, f)),
  }
})

export type Projek = (typeof projek)[number]
