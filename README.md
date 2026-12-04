# Template Website UMKM

Template Next.js untuk website profil, katalog produk, dan pemesanan UMKM. Satu instance memakai satu deployment dan satu database — template ini **bukan multi-tenant** dan tidak menyediakan pendaftaran UMKM.

Status: **template siap pakai** — brand netral `UMKM Demo`, tiga tema, modul opsional, CMS admin, seed demo, dan pemeriksaan kebocoran brand sudah tersedia.

## Fitur

**Core (selalu aktif):** beranda profil, tentang, katalog + kategori, WhatsApp, halaman kebijakan privasi, panel admin produk/kategori/pengaturan/audit.

**Modul opsional:** paket acara + kalender kapasitas, B2B/RFQ instansi, daftar harga PDF, galeri acara, FAQ, dan mode musiman. Semua dapat dinyalakan/dimatikan lewat config atau environment; lihat [`docs/MODULES.md`](docs/MODULES.md).

MVP tidak memiliki checkout, keranjang, pembayaran online, akun pelanggan, atau kurir otomatis. Permintaan yang terkualifikasi diteruskan ke WhatsApp admin atau inbox internal.

## Quickstart 15 menit

Prasyarat: Node.js 24+, pnpm 12+, PostgreSQL 16 (Docker atau lokal).

```bash
pnpm install
cp .env.example .env.local
docker compose up -d
pnpm db:deploy
pnpm db:seed
pnpm dev
```

Buka `http://localhost:3000`; panel admin di `http://localhost:3000/admin`.

> Docker Compose memetakan PostgreSQL ke port **5433**. Jika memakai database lain, sesuaikan `DATABASE_URL` dan `DIRECT_URL` di `.env.local`.
>
> **Volume Docker lama:** compose sekarang memakai volume project-scoped `db-data`. Volume lama `rotirapi-db` tidak dihapus dan tidak dipakai otomatis; hentikan container lama sebelum menjalankan stack baru di port 5433. Data lama perlu dimigrasi/di-dump atau mulai ulang dengan `db:deploy` + `db:seed`. Detail: [`docs/DEPLOY.md`](docs/DEPLOY.md).
>
> Jika volume PostgreSQL lama tetap dipakai, `POSTGRES_DB` hanya berlaku saat volume pertama kali dibuat. Buat database manual bila belum ada:
>
> ```bash
> docker compose exec db psql -U postgres -d postgres -c "CREATE DATABASE umkm_template;"
> ```

Isi minimal `.env.local`: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET` (32+ karakter), `AUTH_URL`, dan `NEXT_PUBLIC_SITE_URL`. Layanan Blob, Upstash, Resend, dan cron bersifat opsional; lihat [`.env.example`](.env.example) dan [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Kredensial admin awal

Seed development memakai:

- Email: `admin@umkm.local`
- Password: `AdminUmkm123!`

Ganti password dan set `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` sebelum production. Seed hanya membuat admin + settings; produk contoh dibuat terpisah oleh `pnpm db:seed:demo`.

Untuk merotasi password admin yang sudah ada, jalankan seed dengan `SEED_ADMIN_ROTATE_PASSWORD="true"` dan `SEED_ADMIN_PASSWORD` baru yang eksplisit. Tanpa password eksplisit, rotasi ditolak. Tanpa flag itu, seed tidak menimpa password lama. Seed tetap meng-upsert settings, jadi backup pengaturan CMS terlebih dahulu. Detail: [`docs/DEPLOY.md`](docs/DEPLOY.md).

### E2E

Playwright menolak database selain `umkm_template` kecuali `E2E_ALLOW_DATABASE=true`. Arahkan eksplisit:

```bash
E2E_DATABASE_URL="postgresql://postgres:postgres@localhost:5433/umkm_template?schema=public" pnpm test:e2e
```

Gunakan `E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` bila admin database uji berbeda. Test tidak menjalankan seed/migrasi otomatis. Perintah yang sama berlaku untuk `test:e2e:core` dan `test:e2e:price`; detail di [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Perintah

| Perintah | Fungsi |
| :--- | :--- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Build dan jalankan produksi |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript |
| `pnpm test` | Unit test (Vitest) |
| `pnpm test:e2e` | E2E semua modul sesuai config |
| `pnpm test:e2e:core` | E2E core-only (semua modul opsional mati) |
| `pnpm test:e2e:price` | E2E price list aktif tanpa B2B |
| `pnpm check:brand` | Gagal jika identitas instance contoh bocor ke kode aplikasi |
| `pnpm db:generate` | Generate Prisma Client |
| `pnpm db:migrate` | Migrasi development |
| `pnpm db:deploy` | Migrasi production |
| `pnpm db:seed` | Admin + settings dari `brand.defaults` |
| `pnpm db:seed:demo` | Kategori, produk, paket, galeri, FAQ contoh |
| `pnpm assets:demo` | Buat ulang aset brand placeholder |
| `pnpm db:studio` | Prisma Studio |
| `pnpm format` | Prettier |

## Dokumentasi

| Dokumen | Isi |
| :--- | :--- |
| [`docs/BRANDING.md`](docs/BRANDING.md) | Mengedit `config/brand.ts`, aset, tema, font, checklist kontras |
| [`docs/MODULES.md`](docs/MODULES.md) | Flag, route aktif/mati, override env, efek nav/sitemap/admin |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | Deploy Vercel + PostgreSQL, kredensial seed, instance baru |
| [`design.md`](design.md) | Design system template |
| [`docs/superpowers/specs/`](docs/superpowers/specs/) | Spesifikasi template UMKM |
| [`docs/superpowers/plans/`](docs/superpowers/plans/) | Rencana implementasi template |
| [`docs/examples/toko-roti-rapi/`](docs/examples/toko-roti-rapi/) | Arsip dokumen instance contoh |
| [`plans/`](plans/) | Rencana fitur instance contoh |
| [`assets/README.md`](assets/README.md) | Aset visual contoh dan lisensi |

## Mulai instance baru

1. Salin repositori ke repositori instance.
2. Ganti `config/brand.ts` dan aset `public/brand/`.
3. Buat database baru, isi `.env.local`.
4. `pnpm db:deploy && pnpm db:seed`.
5. Jalankan `pnpm check:brand` sebelum commit.
6. Deploy dan isi konten asli dari admin.

Panduan lengkap ada di [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Struktur singkat

```text
app/
  (public)/            # halaman publik
  (admin)/admin/       # panel admin
  api/                 # health, PDF, upload, cron, export
components/            # layout, katalog, simulator, RFQ, admin, UI
config/
  brand.ts             # SATU-SATUNYA sumber identitas instance
  themes.ts            # tiga preset tema
  types.ts             # skema Zod brand + flag
  examples/            # contoh identitas instance (tidak diimpor aplikasi)
lib/                   # query, action, validasi, harga, WhatsApp, tema, flag
prisma/                # schema, migrations, seed, seed-demo
public/brand/          # aset identitas instance
scripts/               # generator aset demo + leak check
tests/                 # unit + e2e
docs/                  # dokumentasi template + arsip contoh
```

## Catatan

- Jangan menulis nama, alamat, nomor telepon, atau klaim brand di `app`, `components`, `lib`, atau `prisma`. Identitas hanya dari `config/brand.ts`; jalankan `pnpm check:brand`.
- Jangan mengimpor config brand di Client Component; kirim nilai lewat props dari Server Component.
- Konten produk, kategori, paket, galeri, FAQ, kontak final, jam, legal, dan kapasitas berasal dari CMS/database.
- Simulator menyimpan permintaan, bukan reservasi. Kapasitas bersifat indikatif dan admin tetap mengonfirmasi.
- Seed meng-upsert settings; jangan menjalankan ulang `db:seed` di production setelah admin mengubah pengaturan.
- Harga, MOQ, jam buka, pajak, dan klaim legal adalah tanggung jawab pemilik instance. Jangan mengarang data.
- Jangan commit `.env.local`, `generated/`, `public/uploads/`, atau hasil build.
