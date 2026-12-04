# Design System — Template UMKM

Panduan visual dan interaksi untuk halaman publik dan panel admin template. Token warna berasal dari `config/themes.ts`; `design.md` ini menjelaskan cara memakainya. Identitas brand tidak ditulis di sini — lihat `config/brand.ts` dan `docs/BRANDING.md`.

> **Arah "Editorial Artisan".**
> Referensi visual: [buttersand.com](https://buttersand.com/). Yang diambil adalah disiplinnya, bukan warna atau asetnya: fotografi besar, tipografi serif yang tenang, label sans geometris huruf kapital, garis rambut 1 px, grid 12 kolom, tombol bersudut potong, dan satu aksen jenuh. Palet mengikuti tema instance.
>
> **Token aktif (Artisan, default template)**
>
> | Peran | Nilai |
> | :--- | :--- |
> | Latar halaman | `sand #F3E7D3` |
> | Permukaan | `cream #FBF5EA` |
> | Teks / bidang gelap | `ink #24170F` |
> | Primer | `cocoa #4A2C1D` |
> | Aksen | `red #9E3B2E` |
> | Sekunder | `gold #B07D2A`, `gold-deep #7D5518` |
> | WhatsApp / sukses | `green #245C43` |
> | Border | `#D8C4A8` |
> | Border kontrol | `#9C7F62` |
>
> **Tipografi:** `Source Serif 4` untuk headline dan body tema serif; `Jost` untuk label, navigasi, tombol, harga, dan body tema `coffee`. Body publik 17 px, line-height 1.65. Hanya dua keluarga font.
>
> **Bentuk:** radius 0–2 px, tanpa shadow kartu, pemisah 1 px, tombol outline persegi dan CTA utama dengan `clip-path` sudut potong. Grid maksimum 1440 px; gutter 20 px mobile dan 40 px desktop.
>
> **Motion:** transisi slide hero 700 ms, hover foto `scale(1.03)`, dan `prefers-reduced-motion` dimatikan. Hero memakai carousel slide (gambar, caption, tautan) dengan kontrol sebelumnya/berikutnya dan swipe; tanpa autoplay. Tidak ada fade-up berulang di setiap section.
>
> Bagian historis di bawah tetap menjadi acuan prinsip; nilai implementasi yang berlaku adalah token di `config/themes.ts` dan `app/globals.css`.

## 1. Fondasi Brand

Brand adalah data instance, bukan bagian template. Nilai berikut diisi di `config/brand.ts`:

| Aspek | Sumber |
| :--- | :--- |
| Positioning, janji, kepribadian | `description`, `tagline`, `values` |
| Audiens dan pembeda | Konten halaman `/tentang` dan katalog |
| Nama, tahun, lokasi | Field brand |
| Nada bicara | Panduan ini + konten CMS |

**Nada bicara**

- **B2C:** hangat, sederhana, tidak berlebihan. Contoh: "Dibuat segar setiap pagi."
- **B2B/B2G:** formal, ringkas, berbasis fakta. Contoh: "Kami melayani pengadaan konsumsi rapat dan seminar."
- Hindari "murah meriah", "paling enak", atau klaim yang tidak bisa dibuktikan.
- Jangan mengarang harga, MOQ, jam buka, status pajak, atau klaim halal.

### 1.1 Referensi Visual

Riset referensi instance contoh ada di [`docs/examples/toko-roti-rapi/design-references.md`](docs/examples/toko-roti-rapi/design-references.md). Untuk instance baru, susun referensi sendiri; jangan menyalin identitas instance contoh.

## 2. Prinsip Desain

1. **Foto dulu, dekorasi kemudian.** Produk adalah bukti utama; ornamen tidak boleh mengalahkan foto.
2. **Hangat tetapi kontras.** Nuansa krem/cokelat tidak boleh mengurangi keterbacaan.
3. **Satu aksi utama per layar.** Beranda: pesan/kontak. Instansi: unduh harga atau RFQ.
4. **Rapi secara visual.** Grid, jarak, dan perataan konsisten.
5. **Ramah pelanggan senior.** Target sentuh besar, teks jelas, tanpa animasi yang mengganggu.
6. **Mobile adalah desain utama.** Desktop adalah perluasan, bukan sebaliknya.

## 3. Warna

### 3.1 Token Primitif (Artisan)

| Token | Hex | Penggunaan | Catatan kontras |
| :--- | :--- | :--- | :--- |
| `ink` | `#24170F` | Teks utama, ikon | Sangat tinggi di atas krem |
| `cocoa` | `#4A2C1D` | Heading, tombol primer | Tinggi di atas krem |
| `clay` | `#7A4A2B` | Teks sekunder, border kuat | Aman untuk teks normal |
| `cream` | `#FBF5EA` | Permukaan | — |
| `sand` | `#F3E7D3` | Latar halaman/kartu | — |
| `linen` | `#E6D6BE` | Border dekoratif, pemisah | Dekoratif |
| `gold` | `#B07D2A` | Aksen dekoratif, garis, badge | **Jangan** untuk teks putih kecil |
| `gold-deep` | `#7D5518` | Tautan, teks aksen, focus ring | Aman untuk teks di krem |
| `green` | `#245C43` | Tombol WhatsApp, status sukses | Aman dengan teks putih |
| `red` | `#9E3B2E` | Error, status habis | Aman dengan teks putih |

Tema `coffee` dan `boutique` mengganti nilai primitif dan semantik. Lihat `config/themes.ts` dan `docs/BRANDING.md`.

### 3.2 Token Semantik

`app/globals.css` memuat nilai Artisan sebagai fallback; root layout meng-inject nilai tema aktif sebagai CSS variable.

```css
:root {
  --color-background: var(--color-sand);
  --color-surface: var(--color-cream);
  --color-surface-muted: var(--color-linen);
  --color-foreground: var(--color-ink);
  --color-muted-foreground: #5f5044;
  --color-border: #d8c4a8;
  --color-control-border: #9c7f62;
  --color-primary: var(--color-cocoa);
  --color-primary-foreground: var(--color-cream);
  --color-accent: var(--color-red);
  --color-accent-foreground: var(--color-cream);
  --color-link: var(--color-gold-deep);
  --color-focus: var(--color-red);
  --color-success: var(--color-green);
  --color-danger: #8a2f25;
  --color-wa: var(--color-green);
}
```

**Aturan pakai**

- Tombol emas memakai teks `ink`, bukan putih.
- Teks emas di atas krem memakai `gold-deep`, bukan `gold`.
- Jangan memakai hijau WhatsApp `#25D366` untuk tombol; kontrasnya gagal. Gunakan `green`.
- Border dekoratif memakai `border`; border kontrol interaktif memakai `controlBorder`.
- Status tidak boleh dibedakan hanya dengan warna; sertakan label teks/ikon.
- Periksa setiap pasangan baru dengan alat kontras; target teks normal ≥4.5:1.

## 4. Tipografi

| Peran | Font | Ukuran | Berat | Line height |
| :--- | :--- | :--- | :--- | :--- |
| Display | Source Serif 4 | `clamp(2.5rem, 5vw, 4.5rem)` | 400–600 | 1.05 |
| H1 | Source Serif 4 | 40–48 px | 400–600 | 1.15 |
| H2 | Source Serif 4 | 32–36 px | 400–600 | 1.2 |
| H3 | Source Serif 4 | 24 px | 500–600 | 1.3 |
| H4 | Jost | 20 px | 500–600 | 1.4 |
| Body | Source Serif 4 / Jost | 17 px | 400 | 1.65 |
| Body kecil | Jost | 15 px | 400 | 1.55 |
| Caption/label | Jost | 13–14 px | 500 | 1.4 |
| Harga | Jost | 18–20 px | 600–700 | 1.3 |

**Aturan**

- Huruf body minimal 16 px; untuk pelanggan senior gunakan 17 px.
- Panjang baris maksimal 68 karakter.
- Judul memakai `text-wrap: balance`; paragraf memakai `text-wrap: pretty`.
- Harga memakai `font-variant-numeric: tabular-nums`.
- Jangan memakai ALL CAPS untuk kalimat panjang; gunakan untuk label kecil dengan tracking 0.08em.
- Maksimal dua keluarga font.

**Implementasi**

```tsx
const sans = Jost({ subsets: ["latin"], variable: "--font-jost" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" });
```

`lib/theme.ts` memetakan `theme.fonts.body`/`display` ke `var(--font-source-serif)` atau `var(--font-jost)`. Detail penggantian font: `docs/BRANDING.md`.

## 5. Spacing & Layout

- Skala dasar 4 px: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`.
- Container maksimum 1440 px; gutter 20 px (mobile), 40 px (desktop).
- Grid 12 kolom; konten teks maksimal 720 px.
- Section padding: 64 px mobile, 96 px desktop.
- Jarak antar kartu: 16 px mobile, 24 px desktop.
- Jangan memusatkan paragraf panjang; rata kiri lebih mudah dibaca.

**Breakpoint**

| Nama | Lebar |
| :--- | :--- |
| `sm` | 640 px |
| `md` | 768 px |
| `lg` | 1024 px |
| `xl` | 1280 px |

## 6. Radius, Border, Shadow

| Token | Nilai | Penggunaan |
| :--- | :--- | :--- |
| `radius-sm` | 0 px | Badge, input kecil |
| `radius-md` | 0 px | Tombol, input |
| `radius-lg` | 2 px | Kartu, panel |
| `border` | 1 px `border` | Pemisah halus |
| `shadow-sm` | none | Kartu diam |
| `shadow-md` | none | Kartu hover, dropdown |

Kesan "rapi" datang dari perataan, garis rambut, dan ruang kosong — bukan shadow atau sudut bulat. Tombol utama memakai `cut-corners`.

## 7. Ikonografi

- Gunakan **Lucide** dengan stroke 1.75 px.
- Ukuran: 16 px (inline), 20 px (tombol), 24 px (navigasi).
- Ikon selalu disertai label kecuali ikon universal (tutup, panah).
- Jangan mencampur ikon dari beberapa keluarga.

## 8. Komponen

### 8.1 Tombol

| Varian | Latar | Teks | Penggunaan |
| :--- | :--- | :--- | :--- |
| Primary | `primary` | `primaryForeground` | Aksi utama: Kirim Pesanan, Simpan |
| Secondary | transparan, border `controlBorder` | `cocoa` | Aksi sekunder |
| Ghost | transparan | `cocoa` | Navigasi ringan |
| WhatsApp | `wa` | putih | "Pesan via WhatsApp" |
| Destructive | `danger` | putih | Hapus data |

- Tinggi minimal 44 px; padding horizontal 16–24 px.
- State: default, hover (gelap 8%), active (gelap 12%), focus ring 2 px `focus` offset 2 px, disabled 40% opasitas.
- Label verba: "Kirim Pesanan", bukan "Submit".
- Ikon opsional di kiri; panah di kanan untuk tautan eksternal.

### 8.2 Kartu Produk

- Rasio foto 4:3, `object-cover`, sudut `radius-lg`.
- Badge status di kiri atas: Tersedia (hijau), Pre-Order (emas), Habis (merah).
- Judul maksimal 2 baris; deskripsi maksimal 2 baris.
- Harga: "Mulai Rp5.000" atau "Rp25.000–Rp38.000".
- CTA mengikuti modul yang aktif: "Tanya via WhatsApp" untuk produk biasa; tautan eksternal hanya jika instance mengisi URL-nya.
- Seluruh kartu dapat diklik; jangan membuat dua tautan yang bertumpuk tanpa alasan.

### 8.3 Form

- Label di atas input, selalu terlihat; placeholder bukan pengganti label.
- Helper text 14 px; error 14 px dengan ikon dan `aria-describedby`.
- Input tinggi minimal 44 px; radius `radius-md`.
- Nomor telepon memakai `inputMode="tel"`; angka memakai `inputMode="numeric"`.
- Error ringkasan di atas form saat submit gagal; fokus otomatis ke field pertama yang salah.
- Jangan memvalidasi hanya di klien.

### 8.4 Stepper Simulator

- Tiga langkah: **Paket → Detail Acara → Konfirmasi** (hanya jika modul `events` aktif).
- Indikator progres menampilkan nomor dan label; langkah aktif jelas.
- Di mobile, ringkasan harga menempel di bawah (`sticky bottom`), tetapi tidak menutupi tombol.
- Pengguna dapat kembali tanpa kehilangan data.

### 8.5 Badge & Chip

- Badge status: teks 12–13 px, padding 4×10 px, radius full.
- Chip filter: dapat dipilih, state aktif memakai `cocoa` + teks krem.
- Jangan memakai warna sebagai satu-satunya penanda.

### 8.6 Akordeon FAQ

- Satu item terbuka pada satu waktu (opsional), animasi 150 ms.
- Tombol memakai `aria-expanded` dan `aria-controls`.
- Ikon plus/minus berputar halus; hormati `prefers-reduced-motion`.

### 8.7 Lightbox Galeri

- Klik foto membuka dialog dengan fokus terperangkap.
- Navigasi panah kiri/kanan, tombol tutup 44 px, `Esc` menutup.
- Deskripsi dan kisaran harga tetap terlihat di bawah foto.
- Gambar dimuat dengan ukuran yang sesuai; jangan memuat semua foto besar sekaligus.

### 8.8 Tabel Admin

- Header sticky, baris 48–56 px, zebra halus.
- Kolom aksi di kanan; gunakan menu, bukan deretan ikon.
- Status memakai badge + teks.
- Di mobile, ubah menjadi daftar kartu, bukan tabel horizontal yang sempit.

### 8.9 Sticky CTA Mobile

- Muncul setelah hero terlewati; tinggi 64–72 px; aman dari `safe-area-inset-bottom`.
- Maksimal dua aksi: WhatsApp (utama) dan telepon/rute.
- Jangan menutupi konten terakhir; beri padding bawah pada halaman.

## 9. Blueprint Halaman

Section opsional hanya dirender jika flag modulnya aktif.

### 9.1 Beranda

1. **Hero:** carousel foto instance, eyebrow, H1, satu paragraf, CTA utama.
2. **Trust bar:** 3–4 item dari `brand.trustItems`.
3. **Produk unggulan:** 4–6 kartu, tautan "Lihat semua katalog".
4. **Simulator teaser:** hanya jika `events`.
5. **Galeri acara:** hanya jika `gallery`.
6. **B2B band:** hanya jika `b2b`.
7. **Testimoni:** 2–3 kutipan dengan nama dan konteks; hanya yang disetujui.
8. **Lokasi & jam:** peta statis, alamat, jam, tombol rute.
9. **Footer:** navigasi, kontak, tautan sosial, kebijakan privasi.

### 9.2 Katalog

- Header halaman + deskripsi singkat.
- Search bar dan chip kategori (horizontal scroll di mobile).
- Grid 2 kolom mobile, 3 tablet, 4 desktop.
- Empty state dengan saran menghapus filter + tombol WhatsApp.
- Catatan kecil: "Stok harian terbatas; harga dapat berubah."

### 9.3 Simulator

- Layout dua kolom di desktop: form (8) + ringkasan (4, sticky).
- Mobile: form satu kolom, ringkasan di bawah, CTA sticky.
- Setiap langkah memiliki judul dan penjelasan singkat.
- Setelah submit: loading state, lalu redirect ke WhatsApp atau pesan error yang jelas.

### 9.4 Galeri Acara

- Header + filter kategori.
- Grid seragam 1:1 atau 4:3; hindari masonry yang menyulitkan pemindaian.
- Setiap kartu: foto, judul, kisaran harga, CTA.
- Lightbox untuk detail.

### 9.5 Instansi

- Hero formal dengan nama badan usaha dan ringkasan layanan.
- Blok legalitas: badan usaha, status pajak, NPWP/NIB (bila disetujui), alamat.
- Tabel status pajak dan cakupan pengiriman.
- Kartu unduh daftar harga PDF dengan tanggal berlaku.
- Bukti pengadaan: angka, testimoni, atau logo instansi yang diizinkan.
- Form RFQ dua kolom di desktop, satu kolom di mobile.
- FAQ singkat khusus pengadaan.

### 9.6 Tentang

- Kisah usaha dan timeline dari `brand.establishedYear` bila diisi.
- Nilai dari `brand.values`.
- Foto suasana dan proses produksi.
- Lokasi, jam, kontak, dan peta.

### 9.7 Admin

- Sidebar kiri (desktop), bottom nav/stack (mobile).
- Header dengan nama halaman dan aksi utama.
- Daftar data dengan pencarian, filter status, dan pagination bila perlu.
- Form dalam panel/drawer; validasi inline; tombol simpan sticky di bawah.
- Konfirmasi sebelum menghapus; tampilkan dampak perubahan.
- Menu mengikuti feature flag; jangan menampilkan menu modul yang mati.

## 10. Motion

- Durasi 150–250 ms, easing `ease-out`.
- Animasi hanya untuk memberi umpan balik: hover, buka/tutup, transisi langkah.
- Tidak ada parallax, autoplay video berat, atau animasi looping.
- Hormati `prefers-reduced-motion`; matikan transform dan fade.
- Jangan menggeser layout saat gambar dimuat; gunakan rasio tetap.

## 11. Aksesibilitas

Target **WCAG 2.2 AA**.

- Skip link ke konten utama.
- Fokus terlihat di semua elemen interaktif; jangan menghapus outline tanpa pengganti.
- Urutan heading logis (satu H1 per halaman).
- Form: label, `aria-describedby`, pesan error yang terbaca pembaca layar.
- Gambar: `alt` deskriptif; dekoratif memakai `alt=""`.
- Video/animasi: kontrol pause bila berjalan otomatis.
- Lightbox dan dialog: fokus terperangkap, `Esc` menutup, fokus kembali ke pemicu.
- Status buka/tutup diumumkan dengan teks, bukan hanya warna.
- Target sentuh ≥44×44 px dengan jarak minimal 8 px.
- Kontras teks ≥4.5:1; teks besar ≥3:1.
- Uji dengan keyboard dan pembaca layar sebelum rilis.

## 12. Content Design

**Prinsip**

- Tulis dari sudut pandang pelanggan, bukan fitur internal.
- Satu ide per kalimat; hindari istilah teknis di halaman publik.
- Sebut angka konkret bila tersedia (tahun, jumlah, harga mulai).
- Jangan menjanjikan ketersediaan; gunakan "konfirmasi ketersediaan".

**Contoh microcopy**

| Konteks | Teks |
| :--- | :--- |
| CTA utama | "Pesan Paket Acara" (jika `events`) atau "Lihat Katalog" |
| CTA sekunder | "Lihat Katalog" |
| CTA WhatsApp | "Tanya via WhatsApp" |
| Disclaimer isian | "Isian final dikonfirmasi admin sesuai ketersediaan hari itu." |
| Kapasitas penuh | "Tanggal ini sudah penuh. Silakan pilih tanggal lain atau hubungi admin." |
| Error form | "Nomor WhatsApp belum diisi. Contoh: 0812 3456 7890." |
| Sukses RFQ | "Permintaan Anda sudah kami terima. Admin akan merespons dalam 1×24 jam kerja." |
| Jam tutup | "Toko sedang tutup. Pesan tetap bisa dikirim dan dibalas saat jam kerja." |

**Template pesan WhatsApp**

Nama usaha diambil dari `brand.name` (bukan hardcoded):

```text
Halo {nama usaha}, saya ingin memesan.

Kode: {kode}
Nama: {nama}
Instansi: {instansi atau "-"}
Paket: {jenis} — {tier}
Preferensi isian: {preferensi}
Jumlah: {qty} dus
Tanggal: {tanggal} pukul {jam}
Metode: {ambil di toko / antar}
Alamat: {alamat atau "-"}
Estimasi: Rp{total}

Catatan: {catatan}
Saya setuju data ini digunakan untuk menindaklanjuti pesanan.
```

## 13. Fotografi

- Cahaya alami, hangat, tanpa filter berlebihan.
- Latar kayu, rotan, kain linen, atau meja marmer sederhana.
- Tampilkan tekstur dan detail produk; gunakan foto asli instance.
- Rasio utama 4:3 (katalog) dan 1:1 (galeri); sisakan ruang untuk crop.
- Hindari stok foto, piring plastik, dan latar putih klinis.
- Ukuran unggah maksimal 4 MB; foto dikompresi di browser sebelum dikirim, lalu sistem mengompresi ulang ke WebP.
- Setiap foto wajib memiliki alt text yang menjelaskan isi, bukan nama file.

## 14. Do / Don't

| Do | Don't |
| :--- | :--- |
| Gunakan krem hangat dan cokelat tua | Memakai hitam pekat di seluruh halaman |
| Pertahankan satu CTA utama per layar | Menumpuk lima tombol berwarna sama kuat |
| Tampilkan harga sebagai teks | Menaruh daftar harga dalam gambar |
| Beri jarak lega antar section | Memadatkan semua konten di atas fold |
| Gunakan foto asli instance | Memakai foto stok yang tidak mewakili produk |
| Tulis "mulai dari" untuk kisaran | Menulis harga pasti yang belum dikonfirmasi |
| Uji di HP fisik | Hanya menguji di layar desktop |

## 15. Token CSS (Tailwind 4)

```css
@import "tailwindcss";

@theme {
  --color-ink: #24170f;
  --color-cocoa: #4a2c1d;
  --color-clay: #7a4a2b;
  --color-cream: #fbf5ea;
  --color-sand: #f3e7d3;
  --color-linen: #e6d6be;
  --color-gold: #b07d2a;
  --color-gold-deep: #7d5518;
  --color-green: #245c43;
  --color-red: #9e3b2e;

  --color-background: #f3e7d3;
  --color-surface: #fbf5ea;
  --color-surface-muted: #e6d6be;
  --color-foreground: #24170f;
  --color-muted-foreground: #5f5044;
  --color-border: #d8c4a8;
  --color-control-border: #9c7f62;
  --color-primary: #4a2c1d;
  --color-primary-foreground: #fbf5ea;
  --color-accent: #9e3b2e;
  --color-accent-foreground: #fbf5ea;
  --color-link: #7d5518;
  --color-focus: #9e3b2e;
  --color-success: #245c43;
  --color-danger: #8a2f25;
  --color-wa: #245c43;

  --font-sans: var(--font-jost), "Futura", system-ui, sans-serif;
  --font-serif: var(--font-source-serif), Georgia, serif;
  --font-display: var(--font-source-serif), Georgia, serif;

  --radius-sm: 0px;
  --radius-md: 0px;
  --radius-lg: 2px;
  --shadow-sm: none;
  --shadow-md: none;
}
```

Nilai tema aktif di-inject oleh `lib/theme.ts`; fallback di atas adalah tema Artisan. Gunakan kelas Tailwind (`bg-background`, `text-foreground`, `border-border`) dan jangan menulis nilai hex langsung di komponen.
