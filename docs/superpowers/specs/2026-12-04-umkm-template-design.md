# UMKM Template — Design Spec

**Tanggal:** 4 Desember 2026
**Status:** Disetujui untuk masuk tahap implementation plan
**Basis:** Website Toko Roti Rapi (branch `feat/editorial-redesign`, commit `2d4b83f`)
**Nama paket sementara:** `umkm-template`

## 1. Ringkasan

Mengubah aplikasi Toko Roti Rapi menjadi **template website UMKM** yang dapat dipakai ulang untuk banyak usaha. Satu UMKM memakai satu deployment dan satu database. Identitas brand, tema, dan modul diatur lewat config; konten produk dan operasional diatur lewat CMS.

Template menyediakan tiga preset tema: **Artisan**, **Coffee**, dan **Boutique**. Fitur inti adalah profil UMKM dan katalog produk. Paket acara, B2B/RFQ, daftar harga PDF, galeri, FAQ, dan mode musiman adalah modul opsional.

## 2. Tujuan

- Instance UMKM baru dapat disiapkan dalam ±15 menit dengan mengedit satu file config, mengisi env, dan seed.
- Tidak ada nama brand, alamat, kontak, atau tahun hardcoded di kode aplikasi.
- Semua modul opsional dapat dinyalakan/dimatikan tanpa menghapus data.
- Tema dapat diganti tanpa mengubah struktur halaman atau komponen.
- Data Toko Roti Rapi yang sekarang tidak hilang dan tetap dapat dipakai sebagai instance contoh.

## 3. Non-tujuan

- SaaS multi-tenant dengan pendaftaran UMKM sendiri.
- Branding lengkap dari panel admin.
- Checkout, keranjang, pembayaran online, atau akun pelanggan.
- Editor halaman bebas (page builder).
- Multi-bahasa pada versi pertama.
- Aplikasi mobile native.

## 4. Model produk

- **Satu deployment per UMKM.**
- Developer/operator mengedit `config/brand.ts`, menyiapkan aset di `public/brand/`, mengisi `.env.local`, menjalankan migrasi dan seed, lalu menambah produk dari admin.
- Identitas visual dan fitur berasal dari config.
- Produk, kategori, paket, galeri, FAQ, jam, kontak final, legal, kapasitas, dan harga berasal dari CMS/database.
- Brand demo default: **UMKM Demo**. Contoh Toko Roti Rapi disimpan sebagai config contoh, bukan default.

## 5. Kontrak config

File utama: `config/brand.ts`.

```ts
export type BrandConfig = {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  establishedYear?: number;
  location: {
    city: string;
    area: string;
    address: string;
    mapsUrl: string;
  };
  logo: { src: string; alt: string };
  ogImage: string;
  theme: "artisan" | "coffee" | "boutique";
  schemaType: "LocalBusiness" | "Bakery" | "CafeOrCoffeeShop" | "Store";
  features: FeatureFlags;
  heroSlides: HeroSlide[];
  trustItems: TrustItem[];
  values: { icon: string; title: string; description: string }[];
  galleryLabels: Record<"TAMPAHAN" | "HANTARAN" | "PARCEL", string>;
  packageTypeLabels: Record<"SNACK_BOX" | "NASI_BOX" | "TAMPAHAN", string>;
  defaults: {
    contact: SiteSettings["contact"];
    hours: SiteSettings["hours"];
    links: SiteSettings["links"];
    legal: SiteSettings["legal"];
    payments: string[];
    capacity: SiteSettings["capacity"];
  };
};

export type FeatureFlags = {
  events: boolean;
  b2b: boolean;
  priceList: boolean;
  gallery: boolean;
  faq: boolean;
  seasonal: boolean;
};

export type HeroSlide = {
  image: string;
  alt: string;
  label: string;
  title: string;
  text: string;
  href: string;
  cta: string;
};
```

Aturan:

- `slug` dipakai untuk prefix rate limit dan nama file PDF, bukan untuk URL publik.
- `defaults` hanya fallback seed/pengaturan awal; CMS menimpa.
- `features` divalidasi dengan Zod saat build/start.
- Flag dapat dioverride lewat env untuk pengujian/operasi: `FEATURE_EVENTS`, `FEATURE_B2B`, `FEATURE_PRICE_LIST`, `FEATURE_GALLERY`, `FEATURE_FAQ`, `FEATURE_SEASONAL` (`true`/`false`).
- Tidak ada pemilihan tema dari admin.

## 6. Tema

File: `config/themes.ts`.

```ts
export type Theme = {
  label: string;
  colors: {
    background: string;
    surface: string;
    surfaceMuted: string;
    foreground: string;
    mutedForeground: string;
    border: string;
    primary: string;
    primaryForeground: string;
    accent: string;
    accentForeground: string;
    link: string;
    focus: string;
    success: string;
    danger: string;
    wa: string;
    ink: string;
    cocoa: string;
    gold: string;
    goldDeep: string;
  };
  fonts: {
    body: "serif" | "sans";
    display: "serif" | "sans";
  };
};
```

Preset:

| | Artisan | Coffee | Boutique |
| :--- | :--- | :--- | :--- |
| Latar | `#F3E7D3` | `#EAE1D4` | `#F7F1E9` |
| Permukaan | `#FBF5EA` | `#F8F1E7` | `#FCF8F3` |
| Teks | `#24170F` | `#241B16` | `#211D19` |
| Primer | `#4A2C1D` | `#3B2A21` | `#2E2924` |
| Aksen | `#9E3B2E` | `#8A4726` | `#8B5E4A` |
| Sekunder (dekoratif) | `#B07D2A` | `#A9B08F` | `#A8875A` |
| Sekunder (teks) | `#7D5518` | `#4E5A3E` | `#7A5B32` |
| WhatsApp | `#245C43` | `#3F5D4A` | `#3F5D4A` |
| Body | Source Serif 4 | Jost | Source Serif 4 |
| Display | Source Serif 4 | Source Serif 4 | Source Serif 4 |
| Label/nav | Jost | Jost | Jost |

Implementasi:

- Root layout meng-inject semantic CSS variables dari theme terpilih.
- `globals.css` tetap memakai nilai Artisan sebagai fallback.
- `--font-body` dan `--font-display` diarahkan ke `var(--font-source-serif)` atau `var(--font-jost)`.
- Hanya dua keluarga font yang dimuat: Source Serif 4 dan Jost.
- Semua pasangan teks/latar wajib lolos kontras WCAG AA (≥4.5:1 untuk teks normal, ≥3:1 untuk elemen UI).

## 7. Modul dan route

### Core (selalu aktif)

| Route | Isi |
| :--- | :--- |
| `/` | Profil/beranda |
| `/tentang` | Profil usaha |
| `/katalog` | Katalog + kategori |
| `/api/health` | Health check |
| `/admin` | Dashboard |
| `/admin/login` | Login |
| `/admin/produk` | CRUD produk |
| `/admin/kategori` | CRUD kategori |
| `/admin/pengaturan` | Kontak, jam, tautan, legal, pembayaran |
| `/admin/audit` | Audit log |

### Opsional

| Flag | Route/perilaku |
| :--- | :--- |
| `events` | `/pesan-paket`, `/admin/paket`, `/admin/kalender`, inquiry event, section event di beranda, CTA event |
| `b2b` | `/instansi`, form RFQ, email notifikasi, filter RFQ di inbox |
| `priceList` | `/daftar-harga`, `/admin/harga`, `/api/price-list/[id]`, kartu unduhan |
| `gallery` | `/galeri-acara`, section galeri di beranda, filter galeri |
| `faq` | `/faq`, schema FAQPage, section FAQ |
| `seasonal` | Pengaturan mode musiman dan banner |

Aturan:

- **Inbox** aktif jika `events` atau `b2b` aktif. Jika keduanya mati, `/admin/inbox` 404 dan menu Inbox hilang.
- **Kalender** hanya aktif jika `events`.
- **Price list** independen dari `b2b`.
- PDF berisi produk aktif; bagian paket hanya dimasukkan jika `events` aktif.
- `priceList` aktif tanpa `b2b` tetap punya halaman publik `/daftar-harga`.
- Route yang flag-nya mati mengembalikan `notFound()`; bukan hanya disembunyikan dari menu.
- Sitemap, nav publik, footer, admin nav, dashboard stats, dan E2E mengikuti flag.
- Data lama tidak dihapus saat flag dimatikan.

### Default flag per tema

| Tema | events | b2b | priceList | gallery | faq | seasonal |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Artisan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Coffee | – | – | ✓ | ✓ | ✓ | – |
| Boutique | – | – | ✓ | ✓ | ✓ | – |

## 8. Arsitektur dan struktur file

```text
config/
  brand.ts
  themes.ts
  features.ts
  examples/
    toko-roti-rapi.ts
lib/
  brand.ts
  features.ts
prisma/
  seed.ts
  seed-demo.ts
public/
  brand/
    logo.webp
    og.webp
    hero/
docs/
  BRANDING.md
  MODULES.md
  DEPLOY.md
```

Tanggung jawab:

- `config/brand.ts`: satu-satunya sumber identitas instance.
- `config/themes.ts`: token tema; tidak diedit untuk instance normal.
- `config/features.ts`: validasi flag dan dependency.
- `lib/brand.ts`: akses typed `brand`, helper nama/prefix/SEO.
- `lib/features.ts`: `featureEnabled()`, `requireFeature()`, `inboxEnabled()`, `resolveFeatures()`.
- `prisma/seed.ts`: admin, settings dari `brand.defaults`, kategori dasar dari `brand.demo` jika ada.
- `prisma/seed-demo.ts`: konten contoh terpisah; tidak dijalankan otomatis.
- `public/brand/`: aset milik instance.

Tidak ada perubahan skema database yang diwajibkan. Modul memakai tabel yang sudah ada.

## 9. Batas config dan CMS

| Data | Sumber |
| :--- | :--- |
| Nama, tagline, deskripsi, tahun, lokasi, logo, OG | Config |
| Tema, fitur, hero slides, trust items | Config |
| Kontak, jam, tautan, legal, pembayaran, kapasitas | CMS, fallback config |
| Produk, kategori, paket, galeri, FAQ | CMS |
| Daftar harga PDF | CMS/admin |
| Kalender dan inquiry | CMS/admin |

## 10. Demo, seed, dan aset

- Default seed tidak membuat produk palsu; hanya admin, settings, dan kategori dasar bila disediakan.
- `pnpm db:seed:demo` mengisi kategori, produk, paket, galeri, dan FAQ contoh untuk pengembangan.
- Demo default memakai brand **UMKM Demo** dan aset placeholder netral.
- Aset Toko Roti Rapi yang ber-watermark tidak dipakai untuk demo default; aset itu tetap menjadi contoh di `config/examples/toko-roti-rapi.ts`.
- Aset instance baru ditempatkan di `public/brand/`; config hanya menyimpan path.
- Semua gambar demo wajib memiliki alt text dan lisensi yang jelas.

## 11. Migrasi dari Toko Roti Rapi

1. Buat branch `feat/umkm-template` dari `feat/editorial-redesign`.
2. Tambahkan config, tema, flag, dan helper.
3. Ganti seluruh string brand hardcoded di:
   - `app/layout.tsx`, metadata, dan JSON-LD
   - `components/layout/site-header.tsx`, `site-footer.tsx`
   - `app/(public)/page.tsx`, `tentang`, `katalog`, `galeri-acara`, `faq`, `instansi`, `pesan-paket`
   - `lib/whatsapp.ts`, `lib/settings.ts`, `lib/price-list*.ts`
   - `components/home/hero-slider.tsx`
   - `lib/rate-limit.ts`
   - `prisma/seed.ts`
4. Pindahkan identitas Toko Roti Rapi ke `config/examples/toko-roti-rapi.ts`; data produk dan kontennya tetap berada di database instance contoh, bukan di config.
5. Tambahkan `scripts/check-brand-leaks.mjs` untuk memastikan tidak ada string brand lama di kode aplikasi di luar contoh/test/dokumentasi instance.
6. Jalankan semua test.
7. Perbarui README menjadi quickstart template.

## 12. Perilaku admin

- Admin nav dirender berdasarkan flag.
- Dashboard hanya menampilkan statistik yang relevan.
- `/admin/paket`, `/admin/kalender`, `/admin/harga`, `/admin/inbox` mengikuti flag.
- Filter tipe RFQ hanya muncul jika `b2b` aktif.
- Harga dan produk tetap dapat dikelola tanpa modul event.
- Semua mutasi tetap memakai audit log dan revalidasi tag.

## 13. SEO dan metadata

- `metadataBase` dari `NEXT_PUBLIC_SITE_URL`.
- Judul dan deskripsi memakai `brand.name`/`brand.description`.
- `LocalBusiness` JSON-LD memakai `brand` dan `settings`.
- `FAQPage` hanya jika `faq` aktif.
- Sitemap hanya memuat route yang aktif.
- OG default dari `brand.ogImage`.
- Canonical tetap per halaman.

## 14. Keamanan dan privasi

- Tidak ada perubahan model ancaman besar.
- Rate limit prefix memakai `brand.slug`.
- Consent inquiry/RFQ tetap wajib.
- Cron retensi tetap 12 bulan.
- Feature flag tidak boleh membuka akses admin tanpa session.
- Config tidak boleh memuat secret; secret tetap di env.

## 15. Pengujian

**Unit**

- Validasi `BrandConfig` dan `FeatureFlags`.
- Resolusi flag dari config + env override.
- Dependency flag: inbox, kalender, PDF paket.
- Kontras warna tiap tema.
- Fallback settings dari brand default.
- `check-brand-leaks` gagal jika string brand lama muncul.

**E2E**

- Core-only: katalog, produk, WhatsApp, admin produk, tanpa route event/B2B/PDF.
- Semua modul aktif: event, B2B, PDF, galeri, FAQ, seasonal.
- `priceList` aktif tanpa `b2b`: `/daftar-harga` dan `/admin/harga` tersedia, `/instansi` 404.
- `events` mati: `/pesan-paket`, `/admin/paket`, `/admin/kalender` 404 dan menu hilang.
- Tema: minimal smoke test ketiga tema via config build/test.

**Build**

- `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`.

## 16. Kriteria penerimaan

- Satu file `config/brand.ts` cukup untuk identitas instance baru.
- Tidak ada nama/alamat/kontak brand lama hardcoded di kode aplikasi.
- Tiga tema tampil benar dan lolos kontras AA.
- Core berjalan dengan semua modul opsional mati.
- Semua modul aktif menghasilkan perilaku setara situs Toko Roti Rapi sekarang.
- Nav, footer, sitemap, admin, dan E2E konsisten dengan flag.
- `/daftar-harga` bekerja tanpa B2B.
- Dokumentasi quickstart, branding, modul, dan deploy tersedia.
- Data Toko Roti Rapi tidak berubah.
- Semua pemeriksaan lulus.

## 17. Risiko dan mitigasi

| Risiko | Mitigasi |
| :--- | :--- |
| String brand tertinggal | Script `check-brand-leaks` + review grep |
| Tema merusak kontras | Unit test kontras + audit manual |
| Flag tidak konsisten di nav/sitemap | Helper flag tunggal + E2E matrix |
| PDF/WhatsApp memakai nama lama | Brand sebagai parameter eksplisit + test |
| Aset demo memakai watermark Toko | Placeholder netral terpisah |
| Data lama rusak | Instance/database terpisah; tidak ada migrasi destruktif |
| Config salah | Zod validation saat build/start |

## 18. Tahapan implementasi

1. Fondasi config, tipe, tema, flag, helper.
2. Injeksi tema dan penggantian token.
3. Ekstraksi seluruh string brand.
4. Guard route dan penyesuaian nav/footer/sitemap/admin.
5. Seed dasar, seed demo, contoh Toko, aset.
6. Dokumentasi.
7. Unit test, E2E matrix, build, audit responsif.

## 19. Keputusan yang sudah dikunci

- Satu deployment per UMKM.
- Identitas dari config; konten dari CMS.
- Tiga tema: Artisan, Coffee, Boutique.
- Core: profil, katalog, WhatsApp, CMS produk/kategori/pengaturan, audit.
- Opsional: events, b2b, priceList, gallery, faq, seasonal.
- Price list independen dari B2B.
- Inbox aktif jika events atau b2b.
- Demo default UMKM Demo; Toko Roti Rapi menjadi contoh.
