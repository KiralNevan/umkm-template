# Branding

Panduan mengganti identitas visual instance. Semua identitas instance berasal dari **satu file**: `config/brand.ts`. Jangan menulis nama, alamat, nomor telepon, atau klaim brand di komponen.

## 1. Mengedit `config/brand.ts`

`config/brand.ts` diekspor sebagai `brand` dan divalidasi Zod oleh `defineBrand()`. Build gagal jika ada field yang tidak sesuai skema di `config/types.ts`.

| Field | Fungsi |
| :--- | :--- |
| `slug` | Prefix rate limit dan nama file ekspor/PDF. Hanya huruf kecil, angka, dan tanda hubung. |
| `name`, `shortName`, `tagline`, `description` | Judul, metadata SEO, header, footer, dan JSON-LD. |
| `establishedYear` | Tahun berdiri (opsional). |
| `location` | Kota, area, alamat tampilan, dan URL peta. |
| `logo`, `ogImage` | Path aset publik. Wajib diawali `/`. |
| `theme` | `artisan`, `coffee`, atau `boutique`. |
| `schemaType` | `LocalBusiness`, `Bakery`, `CafeOrCoffeeShop`, atau `Store`. |
| `features` | Flag modul opsional; default mengikuti tema. Lihat [`MODULES.md`](MODULES.md). |
| `heroSlides` | Slide beranda: gambar, alt, label, judul, teks, tautan, CTA. |
| `trustItems`, `values` | Baris kepercayaan dan nilai usaha. |
| `galleryLabels`, `packageTypeLabels` | Label kategori galeri dan tipe paket. |
| `defaults` | Fallback seed/CMS: kontak, jam, tautan, legal, pembayaran, kapasitas. |

Langkah mengganti brand:

1. Ubah `name`, `shortName`, `tagline`, `description`, `slug`, dan `location`.
2. Ganti `logo`, `ogImage`, dan `heroSlides[].image` ke aset baru di `public/brand/`.
3. Sesuaikan `heroSlides`, `trustItems`, `values`, dan label.
4. Pilih `theme`. Default fitur mengikuti tema: Artisan semua aktif; Coffee/Boutique mematikan `events`, `b2b`, dan `seasonal`.
5. Sesuaikan `defaults` (kontak, jam, legal). `defaults.legal.address` dan `defaults.links.maps` diturunkan dari `location`; edit `location` agar keduanya ikut berubah.
6. Jalankan `pnpm check:brand`, `pnpm typecheck`, dan `pnpm test`.

> **Config bukan CMS.** Perubahan `config/brand.ts` hanya dipakai saat seed awal atau build berikutnya untuk nilai yang dibaca langsung dari config. Baris `SiteSetting` yang sudah ada di database **tidak diperbarui** oleh config saja. Setelah instance berjalan, ubah kontak/jam/legal melalui `/admin/pengaturan`, atau reseed dengan sadar bahwa seed meng-upsert settings. Backup pengaturan sebelum reseed.

**Jangan** mengimpor `config/brand.ts` di Client Component. Komponen client menerima nilai brand melalui props dari Server Component. Pengecualian hanya tipe/konstanta murni, bukan objek brand.

## 2. Struktur aset `public/brand/`

```text
public/brand/
  logo.webp          # 512 x 512, latar transparan atau bulat
  og.webp            # 1200 x 630, gambar berbagi sosial
  hero/
    hero-1.webp      # 1200 x 1200
    hero-2.webp      # 1200 x 1200
    hero-3.webp      # 1200 x 1200
```

- Format WebP, kualitas 80–85.
- `logo` tampil sebagai avatar bulat; sisakan ruang aman di tepi.
- `og` tidak boleh memuat teks kecil; judul dibaca dari metadata.
- `alt` wajib deskriptif dan diambil dari config.
- Aset demo netral dapat dibuat ulang dengan `pnpm assets:demo` (menimpa file di atas).
- Aset mentah instance contoh ada di `assets/` dan tidak masuk bundel produksi.

## 3. Tiga tema

Tema adalah preset token warna dan peran font di `config/themes.ts`.

| Tema | Latar | Permukaan | Aksen | Body | Display |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `artisan` | `#F3E7D3` | `#FBF5EA` | `#9E3B2E` | Source Serif 4 | Source Serif 4 |
| `coffee` | `#EAE1D4` | `#F8F1E7` | `#8A4726` | Jost | Source Serif 4 |
| `boutique` | `#F7F1E9` | `#FCF8F3` | `#8B5E4A` | Source Serif 4 | Source Serif 4 |

Default modul per tema: Artisan mengaktifkan semua modul; Coffee dan Boutique mengaktifkan `priceList`, `gallery`, dan `faq` serta mematikan `events`, `b2b`, dan `seasonal`. Tambahkan `features` secara eksplisit hanya jika ingin menimpa default tersebut.

Token yang tersedia:

```text
ink, cocoa, clay, cream, sand, linen, gold, goldDeep, green, red,
background, surface, surfaceMuted, foreground, mutedForeground, border,
controlBorder, primary, primaryForeground, accent, accentForeground,
link, focus, success, danger, wa
```

`lib/theme.ts` memetakan tema ke CSS variable (`--color-*`, `--font-body`, `--font-display`) di root layout. Komponen hanya memakai kelas Tailwind seperti `bg-background`, `text-foreground`, `border-border`, dan `text-gold-deep`. Jangan menulis hex langsung di komponen.

Untuk menambah tema:

1. Tambahkan objek tema di `config/themes.ts`.
2. Tambahkan namanya ke `THEME_NAMES` di `config/types.ts`.
3. Tambahkan pasangan kontras baru di `themeContrastPairs` (`lib/theme.ts`).
4. Jalankan `pnpm test tests/unit/theme.test.ts`.

## 4. Mengganti font

Pergantian font **tidak didukung lewat config** tanpa mengubah kode. Template hanya memuat dua keluarga:

- **Source Serif 4** — display dan body tema serif.
- **Jost** — label, navigasi, tombol, harga, dan body tema `coffee`.

Untuk mengganti font:

1. Ganti import dan instance `next/font/google` di `app/layout.tsx`.
2. Sesuaikan variabel `--font-source-serif`/`--font-jost` atau token font di `globals.css`.
3. Perbarui `config/types.ts` (`Theme.fonts`) dan `config/themes.ts`.
4. Perbarui `lib/theme.ts` dan test kontras/varian font.
5. Periksa ulang line-height, ukuran, dan kontras di semua tema.

Menambah keluarga font ketiga menambah beban jaringan dan tidak disarankan.

## 5. Checklist kontras

Target WCAG 2.2 AA:

- [ ] Teks normal ≥ 4.5:1; teks besar ≥ 3:1.
- [ ] Teks tombol primer di atas `primary` ≥ 4.5:1.
- [ ] Teks aksen memakai `goldDeep`, bukan `gold`, di atas latar terang.
- [ ] Teks putih di atas `green`, `red`, dan `danger` ≥ 4.5:1.
- [ ] Border kontrol interaktif memakai `controlBorder` dan terlihat jelas.
- [ ] Focus ring terlihat di latar `background`, `surface`, dan `surfaceMuted`.
- [ ] Status tidak dibedakan hanya dengan warna; selalu ada teks/ikon.
- [ ] `pnpm test tests/unit/theme.test.ts` lulus untuk ketiga tema.

Jika mengubah token warna, jalankan test kontras. Test menghitung pasangan teks/latar dan elemen UI yang terdaftar di `themeContrastPairs`.
