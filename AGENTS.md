# AGENTS.md — Template Website UMKM

Panduan untuk agen AI dan developer yang bekerja di repositori ini. Aturan Git di `AGENTS.md` global tetap berlaku dan tidak diulang di sini.

## 1. Ringkasan Produk

Template website untuk **satu UMKM per deployment**: profil, katalog produk, WhatsApp, CMS admin, dan modul opsional (paket acara, B2B/RFQ, daftar harga PDF, galeri, FAQ, musiman). Brand default netral adalah `UMKM Demo`; identitas instance sebenarnya ada di `config/brand.ts`.

Template **bukan multi-tenant**: tidak ada pendaftaran UMKM, checkout, keranjang, pembayaran online, akun pelanggan, atau kurir otomatis. Permintaan diteruskan ke WhatsApp admin atau inbox internal.

## 2. Sumber Kebenaran

| Dokumen | Isi |
| :--- | :--- |
| `config/brand.ts` | **Satu-satunya** sumber identitas instance |
| `docs/BRANDING.md` | Cara mengganti brand, aset, tema, font, kontras |
| `docs/MODULES.md` | Feature flag, route aktif/mati, override env |
| `docs/DEPLOY.md` | Setup lokal, database, Vercel, instance baru |
| `design.md` | Design system template |
| `docs/superpowers/specs/` | Spesifikasi template |
| `docs/superpowers/plans/` | Rencana implementasi template |
| `plans/` | Rencana fitur instance contoh (arsip) |
| `docs/examples/toko-roti-rapi/` | Dokumen instance contoh (arsip) |
| `assets/README.md` | Aset visual contoh, sumber, lisensi |

Jika kode dan dokumen berbeda, **jangan diam-diam mengikuti kode**. Catat perbedaan di PR dan tanyakan mana yang benar.

## 3. Stack

| Lapisan | Teknologi |
| :--- | :--- |
| Framework | Next.js 16 (App Router), React 19, TypeScript strict |
| UI | Tailwind CSS 4, shadcn-style components, Lucide |
| Database | PostgreSQL 16 + Prisma 7 |
| Auth | Auth.js v5 (credentials, JWT), Argon2id |
| Validasi | Zod |
| Form | React Hook Form (form kompleks), Server Actions + `useActionState` |
| Storage | Vercel Blob (fallback lokal) |
| Cache/rate limit | Upstash Redis (fallback memori) |
| Email | Resend (opsional) |
| PDF | `pdf-lib` |
| Hosting | Vercel |
| Testing | Vitest, Testing Library, Playwright |
| Package manager | pnpm |

## 4. Perintah

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm test:e2e:core
pnpm test:e2e:price
pnpm check:brand
pnpm db:generate
pnpm db:migrate
pnpm db:deploy
pnpm db:seed
pnpm db:seed:demo
pnpm assets:demo
pnpm db:studio
```

`pnpm check:brand` wajib lulus sebelum commit. Jangan menambahkan allowlist untuk kode aplikasi; perbaiki string yang bocor.

## 5. Struktur Repositori

```text
app/
  (public)/            # halaman publik
  (admin)/admin/       # panel admin, layout terpisah
  api/                 # route handler: PDF, health, upload, cron, export
components/
  ui/                  # primitif UI
  layout/              # header, footer, nav
  marketing/           # section beranda/tentang
  catalog/             # kartu, filter, pencarian
  simulator/           # form paket
  gallery/             # grid, lightbox
  rfq/                 # form instansi
  admin/               # tabel, form, editor
config/
  brand.ts             # identitas instance
  themes.ts            # preset tema
  types.ts             # skema Zod brand + flag
  examples/            # contoh identitas (tidak diimpor aplikasi)
lib/
  db.ts                # Prisma client singleton
  auth.ts              # konfigurasi Auth.js
  brand.ts             # akses typed brand
  features.ts          # flag, guard, inbox
  navigation.ts        # nav publik/admin dari flag
  queries/             # query server + cache tag
  actions/             # server action
  validations/         # skema Zod
  pricing.ts           # logika estimasi (pure)
  whatsapp.ts          # pembentuk pesan (pure)
  settings.ts          # pembacaan site settings
  storage.ts           # upload/hapus Blob
  rate-limit.ts        # rate limit
  theme.ts             # token tema -> CSS variable
  seo.ts               # metadata + JSON-LD
prisma/
  schema.prisma
  migrations/
  seed.ts              # admin + settings dari brand.defaults
  seed-demo.ts         # konten contoh (tidak otomatis)
public/brand/          # aset identitas instance
scripts/               # aset demo + leak check
generated/prisma/      # Prisma Client (generated, tidak di-commit)
tests/                 # unit + e2e
docs/                  # dokumentasi template + arsip contoh
```

## 6. Konvensi Kode

- **TypeScript strict.** Tidak ada `any` tanpa alasan yang dikomentari.
- **Server Component sebagai default.** `"use client"` hanya untuk interaksi nyata.
- **Server Action untuk mutasi.** Route handler hanya untuk PDF, health check, cron, upload, export, dan auth.
- **Zod di setiap batas:** input form, query param, settings, upload, brand config.
- **Uang selalu integer rupiah.** Jangan pakai `float`; format di lapisan tampilan.
- **Tanggal:** simpan UTC; tanggal acara memakai tipe `date`; tampilan memakai `Asia/Jakarta`.
- **Tailwind token saja.** Jangan menulis hex arbitrer di komponen; tambahkan token di `config/themes.ts` dan `globals.css`.
- **Bahasa Indonesia** untuk teks produk. Nada hangat untuk B2C, formal dan ringkas untuk `/instansi`.
- **Aksesibilitas:** label eksplisit, fokus terlihat, target sentuh ≥44 px, kontras ≥4.5:1.
- **Gambar:** WebP, `alt` deskriptif, tanpa teks penting di dalam gambar.
- **Jangan commit secret.** Gunakan `.env.local`; `.env.example` hanya berisi nama variabel/contoh netral.

### Aturan brand (wajib)

- Identitas instance **hanya** di `config/brand.ts`; asetnya di `public/brand/`.
- **Dilarang** menulis nama brand, alamat, nomor telepon, tahun berdiri, atau klaim brand di `app/`, `components/`, `lib/`, dan `prisma/`.
- **Dilarang** mengimpor `config/brand.ts` di Client Component. Kirim nilai lewat props dari Server Component.
- Konten produk, kategori, paket, galeri, FAQ, kontak final, jam, legal, dan kapasitas berasal dari CMS/database.
- Contoh identitas hanya boleh di `config/examples/`, `docs/examples/`, `plans/`, `assets/`, `references/`, dan berkas test.
- Jalankan `pnpm check:brand` setelah mengubah kode yang menyentuh teks brand.

### Aturan modul

- Setiap route opsional harus punya guard `requireFeature()` **dan** aturan di `lib/route-access.ts`/`proxy.ts`.
- Nav publik, nav admin, sitemap, dashboard, dan E2E harus mengikuti flag.
- Inbox aktif jika `events || b2b`. Kalender hanya jika `events`. Price list independen dari B2B.
- Data lama tidak dihapus saat flag dimatikan.
- Detail: `docs/MODULES.md`.

## 7. Alur Kerja

1. Buat branch sebelum mengubah file: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
2. Stage file yang relevan saja; jangan `git add -A`.
3. Jalankan `pnpm lint && pnpm typecheck && pnpm check:brand && pnpm test` sebelum commit.
4. Commit dengan pesan singkat dan jelas.
5. Push branch, buka PR, sertakan ringkasan dan bukti pengujian.
6. Jangan push langsung ke `main`.

## 8. Definition of Done

- Kriteria penerimaan di spec/plan terpenuhi.
- Lint, typecheck, `check:brand`, unit test, dan E2E terkait lulus.
- Tampilan diuji pada 360 px, 768 px, dan 1280 px.
- Aksesibilitas dasar diperiksa (keyboard, label, kontras, fokus).
- Loading, error, dan empty state tersedia.
- Cache tag dan revalidasi diperbarui bila data berubah.
- Dokumentasi diperbarui bila ada keputusan baru.
- Tidak ada data bisnis karangan (harga, MOQ, jam buka, klaim halal) yang belum dikonfirmasi.
- Tidak ada identitas instance yang di-hardcode di luar config/examples/test/docs contoh.

## 9. Testing

- **Unit:** pricing, WhatsApp, validasi Zod, format tanggal/uang, aturan kapasitas, brand config, feature flag, kontras tema, seed config.
- **Integrasi:** server action dengan database uji.
- **E2E:** katalog → simulator → rekap WA; RFQ → inbox; price list tanpa B2B; core-only semua modul mati; admin mengubah harga → halaman publik berubah.
- **Visual/manual:** halaman utama di 4G tersimulasi; uji di HP fisik bila memungkinkan.

## 10. Jebakan Proyek

- **Pesan WhatsApp panjang.** URL `wa.me` punya batas praktis; gunakan kode inquiry dan ringkas pesan.
- **Kapasitas bersifat advisory.** Inquiry yang masuk belum tentu pesanan pasti; konfirmasi tetap manual.
- **Harga marketplace bisa berbeda.** Jangan menyiratkan harga website sama dengan platform lain.
- **Rating/klaim.** Jangan menampilkan skor dari satu platform tanpa persetujuan dan verifikasi.
- **Prisma client di-generate.** Jangan mengedit file di `generated/` atau `node_modules/.prisma`.
- **Serverless tidak untuk job panjang.** PDF dan retensi data harus selesai cepat atau dipindah ke cron.
- **Timezone.** Jangan memakai `new Date()` lokal server; selalu `Asia/Jakarta` untuk jam buka.
- **Kategori musiman.** Jangan hardcode "Lebaran"; ambil dari CMS agar bisa dipakai untuk Natal/Tahun Baru.
- **Consent.** Jangan menyimpan inquiry tanpa `consentAt`.
- **Seed meng-upsert settings.** Jangan jalankan ulang `db:seed` di production setelah admin mengubah pengaturan.
- **Volume Docker lama.** `POSTGRES_DB` tidak membuat database baru pada volume yang sudah ada; lihat `docs/DEPLOY.md`.

## 11. Batasan Keras

- Jangan menambahkan multi-tenant, pendaftaran UMKM, payment gateway, akun pelanggan, atau kurir otomatis tanpa persetujuan pemilik.
- Jangan mengubah logika harga, MOQ, atau kapasitas tanpa memperbarui spec dan test.
- Jangan mempublikasikan produk tanpa foto.
- Jangan menampilkan nomor telepon, alamat, atau klaim legal yang berbeda dari data resmi instance.
- Jangan memakai data pelanggan untuk pemasaran tanpa dasar yang sah.
- Jangan menambahkan allowlist baru ke `scripts/check-brand-leaks.mjs` untuk kode aplikasi.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
