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
  peran: 'Fashion Merchandiser',
  url: 'https://nandaalyn.com', // ganti dengan domain asli atau atur env NEXT_PUBLIC_SITE_URL
  deskripsi: 'Portofolio Nanda Alyn, fashion merchandiser. Pilihan koleksi pakaian dari tahap riset dan pemilihan kain sampai sampel siap masuk toko.',
  petunjuk: ['Tap untuk melihat projek', 'Swipe untuk berganti projek'] as const,
  tentang: 'Aku Nanda Alyn, fashion merchandiser yang mengurus pakaian dari meja riset sampai barang itu siap masuk toko. Sehari-hari, aku menyesuaikan arahan desain dengan hitungan biaya produksi serta hal yang memang dicari pembeli.',
  email: 'nndaalyna@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nndaalyna',
}

export const fotoFooter: Foto & AtasFoto = { src: '/footer.jpg', rasio: 1.3, teks: 'gelap', teksBawah: 'gelap', fokus: [50, 12], alt: 'Model mengayunkan kain organza hijau muda' }

// Halaman About me. Ukuran dan letak foto diatur di globals.css, urutannya mengikuti daftar ini.
export const tentang = {
  kalimat: 'Buatku, pakaian tidak cukup bagus dilihat di foto saja. Bahannya harus masuk akal untuk diproduksi dan tetap nyaman dipakai dari pagi sampai malam.',
  potret: { src: '/tentang/potret.jpg', rasio: 2 / 3, fokus: [50, 45], alt: 'Potret Alyn' },
  cerita: [
    { src: '/tentang/foto-1.jpg', rasio: 1.5, fokus: [60, 40], kalimat: 'Semua koleksi biasanya kumulai dari meja ini dengan membaca catatan penjualan musim lalu sebelum menentukan perkiraan kebutuhan kain serta pola yang paling sesuai untuk dikembangkan di studio.', alt: 'Alyn mengukur pola di meja studio' },
    { src: '/tentang/foto-2.jpg', rasio: 0.8, fokus: [50, 50], kalimat: 'Kain dan benang kupilih dari ketahanan serat dan batas harganya.', alt: 'Tangan mengambil gulungan benang' },
    { src: '/tentang/foto-3.jpg', rasio: 0.75, fokus: [50, 50], kalimat: 'Aku sering duduk langsung di dekat mesin jahit supaya catatan revisi sampel bisa segera dicoba bersama penjahit.', alt: 'Kain dijahit dengan mesin' },
  ],
  penutup: { src: '/tentang/foto-4.jpg', rasio: 16 / 9, fokus: [45, 30], kalimat: 'Aku ingin pakaian ini ringan dipakai bergerak dan tetap awet melewati banyak musim.', alt: 'Kain organza bergerak bersama pemakainya' },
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
      nama: 'Gaun Beludru Lembayung',
      kalimat: 'Aku mengembangkan gaun beludru berlengan panjang dan sarung tangan sewarna ini untuk lini busana acara malam.',
      warna: '#8f6f95',
      layar: { fokus: [48, 40], alt: 'Model mengenakan Gaun Beludru Lembayung' },
      closeup: { teks: 'gelap', teksBawah: 'terang', fokus: [48, 40], alt: 'Close-up model mengenakan Gaun Beludru Lembayung' },
      detail: { fokus: [50, 20], alt: 'Close-up Gaun Beludru Lembayung' },
      fullbody: { fokus: [50, 50], alt: 'Gaun Beludru Lembayung dari kepala sampai kaki' },
      pose: [
        { fokus: [85, 30], alt: 'Gaun Beludru Lembayung, pose 1' },
        { fokus: [58, 35], alt: 'Gaun Beludru Lembayung, pose 2' },
        { fokus: [55, 20], alt: 'Gaun Beludru Lembayung, pose 3' },
        { fokus: [50, 55], alt: 'Gaun Beludru Lembayung, pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Catatan penjualan busana acara akhir tahun menunjukkan banyak pembeli yang mencari gaun panjang tertutup tetapi tetap jatuh lembut saat dipakai duduk maupun berjalan.', alt: 'Riset dan sketsa Gaun Beludru Lembayung' },
        { rasio: 1, fokus: [50, 50], kalimat: 'Beludru warna lembayung itu kupilih karena kilaunya halus.', alt: 'Pemilihan bahan Gaun Beludru Lembayung' },
        { rasio: 1.5, fokus: [50, 50], kalimat: 'Pola rok lurus dan lengan yang sedikit menggelembung harus disusun satu arah supaya pantulan bulu beludru itu tampak seragam dari bahu sampai ke bawah, walaupun pemakaian kainnya akan lebih banyak.', alt: 'Pola Gaun Beludru Lembayung' },
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Gaun dan sarung tangannya kupastikan dipotong dari gulungan kain yang sama agar warnanya tidak belang.', alt: 'Pemotongan Gaun Beludru Lembayung' },
        { rasio: 1.333, fokus: [50, 50], kalimat: 'Permukaan beludru yang licin gampang bergeser di bawah sepatu mesin, sehingga aku terus memantau penjahitan kampuh samping sampai seluruh garis sambungannya rata.', alt: 'Jahit Gaun Beludru Lembayung' },
        { rasio: 0.75, fokus: [50, 50], kalimat: 'Tinggi kerah dan panjang kelim dikoreksi dua sentimeter.', alt: 'Fitting Gaun Beludru Lembayung' },
        { rasio: 0.667, fokus: [50, 50], kalimat: 'Sampel ini sudah lolos cek mutu dan siap diproduksi terbatas.', alt: 'Hasil akhir Gaun Beludru Lembayung' },
      ],
    },
    {
      slug: 'pakaian-2',
      nama: 'Gaun Rajut Hitam',
      kalimat: 'Untuk lini koleksi inti yang terus dicari setiap musim, aku menyiapkan gaun rajut hitam berkerah tinggi dengan sabuk rantai emas.',
      warna: '#b08a72',
      layar: { fokus: [82, 40], alt: 'Model mengenakan Gaun Rajut Hitam' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [48, 40], alt: 'Close-up model mengenakan Gaun Rajut Hitam' },
      detail: { fokus: [50, 0], alt: 'Close-up Gaun Rajut Hitam' },
      fullbody: { fokus: [50, 50], alt: 'Gaun Rajut Hitam dari kepala sampai kaki' },
      pose: [
        { fokus: [52, 0], alt: 'Gaun Rajut Hitam, pose 1' },
        { fokus: [50, 5], alt: 'Gaun Rajut Hitam, pose 2' },
        { fokus: [30, 15], alt: 'Gaun Rajut Hitam, pose 3' },
        { fokus: [25, 100], alt: 'Gaun Rajut Hitam, pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Di kategori busana kerja sampai makan malam, pembeli sering membutuhkan satu gaun hitam polos yang mudah diubah suasananya hanya dengan mengganti aksesori pinggang.', alt: 'Riset dan sketsa Gaun Rajut Hitam' },
        { rasio: 1, fokus: [50, 50], kalimat: 'Rajut halus yang dipakai cukup rapat supaya tidak menerawang.', alt: 'Pemilihan bahan Gaun Rajut Hitam' },
        { rasio: 1.5, fokus: [50, 50], kalimat: 'Pola siluet ramping ini diberi kelonggaran terukur pada bagian pinggul serta lengan yang sering tertarik saat bergerak, sehingga satu ukuran bisa tetap pas untuk bentuk tubuh yang agak berbeda.', alt: 'Pola Gaun Rajut Hitam' },
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Lembaran kain rajut itu diistirahatkan dulu semalaman di meja potong agar susutnya tidak mengubah ukuran jadi.', alt: 'Pemotongan Gaun Rajut Hitam' },
        { rasio: 1.333, fokus: [50, 50], kalimat: 'Aku meminta penjahit memakai benang elastis untuk kerah tinggi dan bagian siku supaya jahitannya tidak akan putus saat gaun itu ditarik.', alt: 'Jahit Gaun Rajut Hitam' },
        { rasio: 0.75, fokus: [50, 50], kalimat: 'Bobot rantai pinggang diuji agar tidak menarik garis gaun.', alt: 'Fitting Gaun Rajut Hitam' },
        { rasio: 0.667, fokus: [50, 50], kalimat: 'Produk ini siap masuk rak koleksi dasar dalam ukuran S sampai XL.', alt: 'Hasil akhir Gaun Rajut Hitam' },
      ],
    },
    {
      slug: 'pakaian-3',
      nama: 'Setelan Jaket Kotak',
      kalimat: 'Setelan jaket ritsleting longgar warna merah muda dan kotak biru ini mengisi bagian kasual yang lebih mencolok.',
      warna: '#e07ab0',
      layar: { fokus: [85, 40], alt: 'Model mengenakan Setelan Jaket Kotak' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [64, 40], alt: 'Close-up model mengenakan Setelan Jaket Kotak' },
      detail: { fokus: [50, 25], alt: 'Close-up Setelan Jaket Kotak' },
      fullbody: { fokus: [50, 50], alt: 'Setelan Jaket Kotak dari kepala sampai kaki' },
      pose: [
        { fokus: [50, 40], alt: 'Setelan Jaket Kotak, pose 1' },
        { fokus: [85, 80], alt: 'Setelan Jaket Kotak, pose 2' },
        { fokus: [50, 25], alt: 'Setelan Jaket Kotak, pose 3' },
        { fokus: [45, 40], alt: 'Setelan Jaket Kotak, pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Segmen pembeli muda biasanya cepat tertarik pada setelan santai berpotongan longgar yang warnanya sudah menonjol sejak dilihat di foto katalog.', alt: 'Riset dan sketsa Setelan Jaket Kotak' },
        { rasio: 1, fokus: [50, 50], kalimat: 'Kain tebal merah muda itu diuji tahan lunturnya terhadap manset putih.', alt: 'Pemilihan bahan Setelan Jaket Kotak' },
        { rasio: 1.5, fokus: [50, 50], kalimat: 'Garis sambungan panel kotak yang melengkung dari dada ke lengan kuatur ulang bersama pembuat pola supaya biaya potongnya tetap masuk hitungan tanpa menghilangkan bentuk grafis yang sudah disepakati.', alt: 'Pola Setelan Jaket Kotak' },
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Panel kotak biru dipotong satu per satu agar garisnya bertemu pas di sambungan depan.', alt: 'Pemotongan Setelan Jaket Kotak' },
        { rasio: 1.333, fokus: [50, 50], kalimat: 'Ritsleting putih pada bagian depan kuperiksa berulang kali karena bahan yang tebal itu mudah bergelombang jika tarikan kain saat dijahit tidak seimbang.', alt: 'Jahit Setelan Jaket Kotak' },
        { rasio: 0.75, fokus: [50, 50], kalimat: 'Bahu turun dan panjang celana dicek ulang pada model.', alt: 'Fitting Setelan Jaket Kotak' },
        { rasio: 0.667, fokus: [50, 50], kalimat: 'Setelan ini dijadwalkan keluar lebih awal sebagai pajangan depan toko.', alt: 'Hasil akhir Setelan Jaket Kotak' },
      ],
    },
    {
      slug: 'pakaian-4',
      nama: 'Setelan Blazer Biru',
      kalimat: 'Blazer potong pendek dan celana pinggang tinggi ini dibuat dengan kode barang terpisah supaya pembeli bisa memilih salah satunya atau sekaligus satu set.',
      warna: '#7fb2d6',
      layar: { fokus: [31, 40], alt: 'Model mengenakan Setelan Blazer Biru' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [66, 40], alt: 'Close-up model mengenakan Setelan Blazer Biru' },
      detail: { fokus: [50, 0], alt: 'Close-up Setelan Blazer Biru' },
      fullbody: { fokus: [50, 50], alt: 'Setelan Blazer Biru dari kepala sampai kaki' },
      pose: [
        { fokus: [40, 3], alt: 'Setelan Blazer Biru, pose 1' },
        { fokus: [50, 5], alt: 'Setelan Blazer Biru, pose 2' },
        { fokus: [60, 5], alt: 'Setelan Blazer Biru, pose 3' },
        { fokus: [50, 3], alt: 'Setelan Blazer Biru, pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Permintaan setelan kerja berwarna terang sedang naik, jadi aku menyusun pasangan blazer pendek dan celana semata kaki yang tetap kuat jika dijual terpisah.', alt: 'Riset dan sketsa Setelan Blazer Biru' },
        { rasio: 1, fokus: [50, 50], kalimat: 'Tenun biru muda ini tidak mudah kusut saat dipakai seharian.', alt: 'Pemilihan bahan Setelan Blazer Biru' },
        { rasio: 1.5, fokus: [50, 50], kalimat: 'Pada tahap pembagian ukuran dari S sampai L, panjang blazer dan tinggi pinggang celana itu harus disesuaikan bersama agar perbandingan atas dan bawahnya tidak terputus pada tubuh yang lebih tinggi.', alt: 'Pola Setelan Blazer Biru' },
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Susunan pola pada kain diatur rapat supaya sisa potongnya sedikit dan biaya bahan tetap terjaga.', alt: 'Pemotongan Setelan Blazer Biru' },
        { rasio: 1.333, fokus: [50, 50], kalimat: 'Sebelum lini sampel mulai menjahit, aku memastikan dua kancing sewarna dan gesper sabuk yang berlapis kain sama sudah datang dari pemasok.', alt: 'Jahit Setelan Blazer Biru' },
        { rasio: 0.75, fokus: [50, 50], kalimat: 'Kerah lapel dan lebar kaki celana diperiksa sambil duduk.', alt: 'Fitting Setelan Blazer Biru' },
        { rasio: 0.667, fokus: [50, 50], kalimat: 'Kedua potongannya sudah disetujui untuk produksi musim depan.', alt: 'Hasil akhir Setelan Blazer Biru' },
      ],
    },
    {
      slug: 'pakaian-5',
      nama: 'Setelan Celana Lipit',
      kalimat: 'Jumlah produksi paduan atasan bulu putih dan celana lipit bermotif ini memang dibatasi sejak awal sebagai koleksi khusus acara pesta.',
      warna: '#a9b0b5',
      layar: { fokus: [25, 40], alt: 'Model mengenakan Setelan Celana Lipit' },
      closeup: { teks: 'gelap', teksBawah: 'gelap', fokus: [60, 40], alt: 'Close-up model mengenakan Setelan Celana Lipit' },
      detail: { fokus: [50, 5], alt: 'Close-up Setelan Celana Lipit' },
      fullbody: { fokus: [50, 50], alt: 'Setelan Celana Lipit dari kepala sampai kaki' },
      pose: [
        { fokus: [50, 5], alt: 'Setelan Celana Lipit, pose 1' },
        { fokus: [45, 60], alt: 'Setelan Celana Lipit, pose 2' },
        { fokus: [45, 5], alt: 'Setelan Celana Lipit, pose 3' },
        { fokus: [50, 45], alt: 'Setelan Celana Lipit, pose 4' },
      ],
      proses: [
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Koleksi khusus ini kuperhitungkan volumenya sejak tahap sketsa agar bisa menarik perhatian pada acara peluncuran tanpa meninggalkan stok berlebih di gudang.', alt: 'Riset dan sketsa Setelan Celana Lipit' },
        { rasio: 1, fokus: [50, 50], kalimat: 'Dua bahan yang kontras ini dipesan dari pemasok berbeda dengan jadwal kirim yang disamakan.', alt: 'Pemilihan bahan Setelan Celana Lipit' },
        { rasio: 1.5, fokus: [50, 50], kalimat: 'Panel lipit bungkus di sisi depan celana digambar terpisah dari pola utama supaya jatuhnya tetap rapi dan lipatannya tidak akan menganga ketika pemakai berjalan atau menaiki tangga.', alt: 'Pola Setelan Celana Lipit' },
        { rasio: 0.8, fokus: [50, 50], kalimat: 'Kain bertekstur bulu itu dipotong di meja terpisah agar seratnya tidak menempel ke kain celana.', alt: 'Pemotongan Setelan Celana Lipit' },
        { rasio: 1.333, fokus: [50, 50], kalimat: 'Bagian dalam atasan ditutup furing halus, lalu rantai tipis untuk bahu dan pinggul dipasang memakai pengait yang bisa dilepas sebelum dicuci.', alt: 'Jahit Setelan Celana Lipit' },
        { rasio: 0.75, fokus: [50, 50], kalimat: 'Tiga kancing celana dan kaitan atasan diuji saat bergerak.', alt: 'Fitting Setelan Celana Lipit' },
        { rasio: 0.667, fokus: [50, 50], kalimat: 'Setelan terbatas ini dirilis bersama panduan perawatan khusus pada labelnya.', alt: 'Hasil akhir Setelan Celana Lipit' },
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
