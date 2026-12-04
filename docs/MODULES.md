# Modul dan Feature Flag

Core (profil, katalog, WhatsApp, admin produk/kategori/pengaturan/audit) selalu aktif. Enam modul lain dapat dinyalakan atau dimatikan per instance.

## 1. Tabel flag

| Flag | Default template | Route publik | Route admin | Efek lain |
| :--- | :---: | :--- | :--- | :--- |
| `events` | `true` | `/pesan-paket` | `/admin/paket`, `/admin/kalender` | Inquiry paket, section paket di beranda, CTA paket, bagian paket di PDF |
| `b2b` | `true` | `/instansi` | — | Form RFQ, notifikasi email RFQ, filter RFQ di inbox |
| `priceList` | `true` | `/daftar-harga`, `/api/price-list/[id]` | `/admin/harga` | Kartu unduhan PDF; **tidak bergantung pada `b2b`** |
| `gallery` | `true` | `/galeri-acara` | `/admin/galeri` | Section galeri di beranda, filter galeri |
| `faq` | `true` | `/faq` | `/admin/faq` | Section FAQ dan schema FAQPage |
| `seasonal` | `true` | — | — | Mode musiman di pengaturan, banner musiman, toggle kategori musiman |

Default flag mengikuti tema. `features` di `config/brand.ts` bersifat opsional dan hanya menimpa nilai tema:

| Tema | events | b2b | priceList | gallery | faq | seasonal |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `artisan` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `coffee` | – | – | ✓ | ✓ | ✓ | – |
| `boutique` | – | – | ✓ | ✓ | ✓ | – |

Aturan turunan:

- **Inbox** aktif jika `events` **atau** `b2b` aktif. Jika keduanya mati, `/admin/inbox` mengembalikan 404 dan menu Inbox hilang.
- **Kalender** hanya aktif jika `events` aktif.
- **Price list** tetap aktif tanpa `b2b`.
- **Daftar harga PDF** memuat produk aktif; bagian paket hanya dimasukkan jika `events` aktif.
- Route yang flag-nya mati mengembalikan **404**, bukan hanya disembunyikan dari menu.
- Data lama **tidak dihapus** saat modul dimatikan.

## 2. Mengatur flag

### Dari config instance

Default build/start berasal dari tema. Tambahkan `features` di `config/brand.ts` hanya untuk menimpa sebagian nilai:

```ts
features: {
  b2b: false,
  seasonal: false,
},
```

Nilai yang tidak ditulis tetap mengikuti `themeFeatureDefaults` di `config/types.ts`.

### Override lewat environment

Isi variabel berikut dengan string `"true"` atau `"false"`:

```text
FEATURE_EVENTS
FEATURE_B2B
FEATURE_PRICE_LIST
FEATURE_GALLERY
FEATURE_FAQ
FEATURE_SEASONAL
```

Contoh `.env.local`:

```bash
FEATURE_EVENTS="false"
FEATURE_B2B="false"
FEATURE_PRICE_LIST="true"
```

Aturan resolusi (`lib/feature-flags.ts`):

1. Jika env tidak diisi, pakai nilai `brand.features` (default tema + override `config/brand.ts`).
2. Jika env diisi `"true"`, modul aktif.
3. Nilai lain (termasuk `"false"` atau salah tulis) membuat modul nonaktif.

Override env berguna untuk preview Vercel, pengujian E2E, atau mematikan modul sementara tanpa mengubah config.

## 3. Efek pada UI dan SEO

- **Navigasi publik dan footer** (`lib/navigation.ts`) hanya menampilkan route yang aktif.
- **Navigasi admin** (`lib/navigation.ts`) menyembunyikan menu Paket, Kalender, Galeri, FAQ, Harga, dan Inbox sesuai flag.
- **Sitemap** (`app/sitemap.ts`) hanya memuat route yang aktif.
- **Dashboard admin** tidak menampilkan statistik modul yang mati.
- **Proxy** (`proxy.ts`) memblokir route opsional yang mati dengan status 404 sebelum halaman dirender.
- **Halaman** juga memanggil `requireFeature()` sebagai lapisan kedua.
- **PDF daftar harga** menyesuaikan bagian paket dengan flag `events`.

## 4. Matriks pengujian

| Perintah | Konfigurasi | Cakupan |
| :--- | :--- | :--- |
| `pnpm test:e2e` | `config/brand.ts` | Brand, modul aktif, price list, alur inquiry |
| `pnpm test:e2e:core` | Semua modul `false` | Core tetap jalan; lima route opsional 404 |
| `pnpm test:e2e:price` | Hanya `priceList` aktif | `/daftar-harga` 200; `/instansi` 404 |

Semua suite E2E memakai `tests/e2e/env.ts`: `E2E_DATABASE_URL` (fallback `DATABASE_URL`) wajib menunjuk database bernama `umkm_template`, kecuali `E2E_ALLOW_DATABASE=true`. Test tidak menjalankan seed/migrasi. Contoh:

```bash
E2E_DATABASE_URL="postgresql://postgres:postgres@localhost:5433/umkm_template?schema=public" pnpm test:e2e
```

Tambahkan modul baru berarti:

1. Tambahkan flag di `config/types.ts` dan `featureFlagsSchema`.
2. Tambahkan default tema di `themeFeatureDefaults` (`config/types.ts`); override eksplisit hanya di `config/brand.ts` bila diperlukan.
3. Tambahkan aturan route di `lib/route-access.ts` dan matcher `proxy.ts`.
4. Filter navigasi publik/admin, sitemap, dan dashboard.
5. Tambahkan guard `requireFeature()` di halaman dan server action.
6. Tambahkan test unit flag dan test E2E matriks.
