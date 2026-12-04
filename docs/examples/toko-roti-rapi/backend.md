# Backend Guide — Toko Roti Rapi

Panduan implementasi server, database, autentikasi, dan integrasi. Stack: Next.js Server Actions, Prisma, PostgreSQL, Auth.js, Zod, Vercel Blob, Upstash Redis, Resend, dan `@react-pdf/renderer`.

## 1. Prinsip

1. **Server adalah sumber kebenaran.** Harga, kapasitas, dan total dihitung ulang di server.
2. **Validasi di setiap batas.** Form, query param, upload, settings.
3. **Transaksi untuk keputusan yang bergantung pada data lain** (kapasitas, kode unik).
4. **Idempoten.** Submit ganda tidak boleh membuat dua inquiry.
5. **Minimal data.** Simpan hanya yang diperlukan untuk menindaklanjuti permintaan.
6. **Dapat diaudit.** Perubahan harga, status, dan pengaturan dicatat.
7. **Gagal dengan jelas.** Pesan untuk pengguna, log untuk developer.

## 2. Stack Backend

| Kebutuhan | Pilihan |
| :--- | :--- |
| Runtime | Node.js 22 (Vercel) |
| ORM | Prisma |
| Database | PostgreSQL 16 (Neon) |
| Auth | Auth.js v5, Credentials, JWT |
| Hash password | Argon2id (`@node-rs/argon2`) |
| Validasi | Zod |
| Rate limit | Upstash Redis |
| Storage | Vercel Blob |
| Email | Resend |
| PDF | `@react-pdf/renderer` |
| Gambar | `sharp` |

## 3. Skema Prisma

```prisma
generator client {
  provider            = "prisma-client"
  output              = "../generated/prisma"
  importFileExtension = "ts"
}

datasource db {
  provider = "postgresql"
}

enum Role {
  OWNER
  ADMIN
}

enum OrderType {
  READY
  PO
}

enum TaxStatus {
  BEBAS_PPN
  PPN
  PPH
  PAJAK_DAERAH
}

enum PackageType {
  SNACK_BOX
  NASI_BOX
  TAMPAHAN
}

enum GalleryCategory {
  TAMPAHAN
  HANTARAN
  PARCEL
}

enum InquiryType {
  CUSTOM_BOX
  RFQ
  HANTARAN
}

enum InquiryStatus {
  NEW
  CONTACTED
  QUOTED
  CONFIRMED
  DONE
  CANCELLED
}

enum DeliveryMethod {
  PICKUP
  DELIVERY
}

model Category {
  id         Int       @id @default(autoincrement())
  name       String
  slug       String    @unique
  isSeasonal Boolean   @default(false)
  isActive   Boolean   @default(true)
  sortOrder  Int       @default(0)
  products   Product[]
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt
}

model Product {
  id           Int            @id @default(autoincrement())
  categoryId   Int
  category     Category       @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  name         String
  slug         String         @unique
  description  String?
  priceMin     Int
  priceMax     Int?
  priceNote    String?
  unit         String         @default("pcs")
  minOrder     Int            @default(1)
  leadTimeDays Int            @default(0)
  taxStatus    TaxStatus      @default(BEBAS_PPN)
  orderType    OrderType      @default(READY)
  isAvailable  Boolean        @default(true)
  isFeatured   Boolean        @default(false)
  sortOrder    Int            @default(0)
  images       ProductImage[]
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt

  @@index([categoryId, isAvailable, sortOrder])
  @@index([isFeatured, isAvailable])
}

model ProductImage {
  id        Int     @id @default(autoincrement())
  productId Int
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  url       String
  altText   String
  sortOrder Int     @default(0)

  @@index([productId, sortOrder])
}

model PackageTemplate {
  id                Int         @id @default(autoincrement())
  name              String
  type              PackageType
  tier              String
  basePrice         Int
  includesPackaging Boolean     @default(true)
  packagingPrice    Int?
  includesDrink     Boolean     @default(false)
  drinkPrice        Int?
  minOrder          Int         @default(20)
  maxOrderQuantity  Int?
  leadTimeDays      Int         @default(2)
  compositionNote   String?
  isActive          Boolean     @default(true)
  sortOrder         Int         @default(0)
  createdAt         DateTime    @default(now())
  updatedAt         DateTime    @updatedAt

  @@unique([type, tier])
  @@index([isActive, sortOrder])
}

model Gallery {
  id         Int             @id @default(autoincrement())
  title      String
  category   GalleryCategory
  imageUrl   String
  imageAlt   String?
  caption    String?
  priceMin   Int?
  priceMax   Int?
  isSeasonal Boolean         @default(false)
  isActive   Boolean         @default(true)
  sortOrder  Int             @default(0)
  createdAt  DateTime        @default(now())
  updatedAt  DateTime        @updatedAt

  @@index([category, isActive, sortOrder])
}

model Faq {
  id        Int     @id @default(autoincrement())
  question  String
  answer    String
  category  String?
  sortOrder Int     @default(0)
  isActive  Boolean @default(true)

  @@index([isActive, sortOrder])
}

model Inquiry {
  id             Int             @id @default(autoincrement())
  code           String          @unique
  clientToken    String?         @unique
  customerName   String
  phone          String
  email          String?
  organization   String?
  type           InquiryType
  status         InquiryStatus   @default(NEW)
  eventDate      DateTime?       @db.Date
  eventTime      String?
  method         DeliveryMethod?
  address        String?
  quantity       Int?
  estimatedTotal Int?
  details        Json?
  adminNotes     String?
  consentAt      DateTime
  consentVersion String?
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt

  @@index([status, createdAt])
  @@index([eventDate, status])
  @@index([type, createdAt])
}

model ProductionCalendar {
  id        Int      @id @default(autoincrement())
  date      DateTime @unique @db.Date
  maxBoxes  Int
  isClosed  Boolean  @default(false)
  cutOffAt  DateTime?
  notes     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model SiteSetting {
  key       String   @id
  value     Json
  updatedAt DateTime @updatedAt
}

model PriceList {
  id         Int      @id @default(autoincrement())
  version    String
  validFrom  DateTime @db.Date
  validUntil DateTime? @db.Date
  fileUrl    String
  isActive   Boolean  @default(false)
  createdBy  Int?
  createdAt  DateTime @default(now())

  @@index([isActive, validFrom])
}

model User {
  id           Int       @id @default(autoincrement())
  name         String
  email        String    @unique
  passwordHash String
  role         Role      @default(ADMIN)
  isActive     Boolean   @default(true)
  lastLoginAt  DateTime?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

model AuditLog {
  id        Int      @id @default(autoincrement())
  userId    Int?
  entity    String
  entityId  String
  action    String
  diff      Json?
  createdAt DateTime @default(now())

  @@index([entity, entityId])
  @@index([createdAt])
}
```

> **Prisma 7:** URL database tidak lagi ditulis di schema. Konfigurasi ada di `prisma.config.ts`; runtime memakai adapter `PrismaPg` (`lib/db.ts`), dan client diimpor dari `@/generated/prisma/client`. Jalankan `pnpm db:generate` setelah mengubah schema; seed dijalankan dengan `pnpm db:seed`.

**Catatan skema**

- `priceMin`/`priceMax` integer rupiah; `priceMax` null berarti harga tunggal.
- `clientToken` mencegah duplikasi submit.
- `Inquiry.details` menyimpan snapshot pilihan paket (tier, preferensi, add-on) agar riwayat tidak berubah saat harga diperbarui.
- `ProductionCalendar` tidak menyimpan `bookedBoxes`; kapasitas terpakai dihitung dari inquiry aktif agar tidak terjadi drift.
- `PriceList.createdBy` tidak dijadikan relasi agar penghapusan user tidak menghapus riwayat.

## 4. Migrasi & Seed

- Gunakan `prisma migrate dev` untuk development, `prisma migrate deploy` di CI/production.
- Jangan mengedit migrasi yang sudah diterapkan; buat migrasi baru.
- Migrasi harus *backward compatible*: tambah kolom nullable/default, deploy kode, baru hapus kolom lama.
- Seed development: 8 kategori, contoh produk, 3 tier paket, 1 admin, settings default. Semua nilai yang belum dikonfirmasi diberi komentar `TODO_CONFIRM`.
- Seed production: hanya admin awal dan settings; jangan memasukkan produk contoh.
- Tambahkan ekstensi pencarian:

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX product_name_trgm_idx ON "Product" USING GIN (name gin_trgm_ops);
```

## 5. Auth & RBAC

- Auth.js v5 Credentials Provider; session JWT; `maxAge` 8 jam.
- Password di-hash dengan Argon2id (memory 19 MB, iterations 2, parallelism 1 — sesuaikan dengan batas serverless).
- Login: rate limit 5 percobaan / 15 menit per IP + email; pesan error generik.
- `authorize()` mengembalikan user hanya jika `isActive = true`.
- Callback `jwt` menyimpan `id`, `role`, `name`; callback `session` mengeksposnya.
- `requireAdmin()` di `lib/auth.ts` dipanggil di **setiap** server action admin dan di layout `/admin`.
- Role `OWNER` boleh mengelola user dan pengaturan; `ADMIN` boleh mengelola konten dan inbox.
- Nonaktifkan user dengan `isActive = false`; sesi lama akan ditolak pada pengecekan database di callback berikutnya (atau tunggu maksimal 8 jam bila memakai JWT murni).
- Jangan menyimpan token di localStorage.

## 6. Validasi & Format Error

Semua input divalidasi Zod. Bentuk hasil standar:

```ts
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };
```

- Petakan `error.issues` ke `fieldErrors`.
- Jangan mengembalikan pesan Prisma mentah.
- Log error server dengan ID korelasi; tampilkan ID tersebut di UI error.
- Validasi ulang kepemilikan data (mis. inquiry hanya bisa diubah admin).

**Contoh skema RFQ**

```ts
export const rfqSchema = z.object({
  organization: z.string().min(2).max(120),
  picName: z.string().min(2).max(80),
  position: z.string().max(80).optional(),
  phone: z.string().regex(/^(\+?62|0)8[1-9][0-9]{6,11}$/),
  email: z.string().email().optional().or(z.literal("")),
  needType: z.enum(["snack_box", "nasi_box", "tampahan", "lainnya"]),
  quantity: z.coerce.number().int().min(1).max(10000),
  eventDate: z.string().date(),
  budget: z.coerce.number().int().min(0).optional(),
  notes: z.string().max(1000).optional(),
  consent: z.literal(true),
  website: z.string().max(0), // honeypot
});
```

## 7. Server Actions

| Action | Auth | Input | Efek | Revalidate |
| :--- | :--- | :--- | :--- | :--- |
| `createInquiry` | Publik + rate limit | `inquirySchema` | Simpan inquiry, kembalikan `waUrl` | — |
| `createRfq` | Publik + rate limit | `rfqSchema` | Simpan inquiry tipe RFQ, kirim email | — |
| `login` / `logout` | Publik / session | Kredensial | Session | — |
| `upsertProduct` | Admin | `productSchema` | Buat/ubah produk | `products`, `home` |
| `deleteProduct` | Admin | `id` | Hapus produk + gambar | `products`, `home` |
| `toggleProductAvailability` | Admin | `id`, `isAvailable` | Ubah status | `products` |
| `upsertPackage` | Admin | `packageSchema` | Buat/ubah tier | `packages`, `home` |
| `toggleSeasonalCategory` | Admin | `id`, `isActive` | Tampilkan/sembunyikan | `products`, `home` |
| `upsertGallery` | Admin | `gallerySchema` | Buat/ubah galeri | `galleries`, `home` |
| `upsertFaq` | Admin | `faqSchema` | Buat/ubah FAQ | `faqs` |
| `updateInquiryStatus` | Admin | `id`, `status`, `note?` | Ubah status + audit | — |
| `updateInquiryNotes` | Admin | `id`, `notes` | Simpan catatan | — |
| `updateSettings` | Admin | `settingsSchema` | Simpan settings | `settings`, `home` |
| `upsertCalendarDate` | Admin | `calendarSchema` | Atur kuota/tutup | `calendar` |
| `publishPriceList` | Owner/Admin | Metadata + file | Simpan versi PDF | `price-lists` |
| `deletePriceList` | Owner | `id` | Nonaktifkan versi | `price-lists` |

**Aturan**

- Jangan pernah mempercayai `total`, `price`, atau `role` dari klien.
- Setiap action admin memanggil `requireAdmin()` lebih dulu.
- Action yang mengubah data menulis audit log.
- Gunakan `after()` untuk email non-kritis agar respons tidak tertahan.
- Kembalikan objek serializable; jangan `Date` mentah tanpa format.

## 8. Route Handlers

| Route | Method | Fungsi | Auth |
| :--- | :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | GET/POST | Auth.js | — |
| `/api/health` | GET | Status aplikasi + database | — |
| `/api/price-list/[id]` | GET | Unduh PDF harga | Publik |
| `/api/admin/upload` | POST | Upload gambar (FormData) | Admin |
| `/api/cron/retention` | GET | Retensi data | `CRON_SECRET` |

- Route handler upload memakai `sharp` dan `Vercel Blob`; jangan lewat Server Action agar batas ukuran tubuh terkontrol.
- `/api/health` hanya mengembalikan `{ ok, version, time }`; jangan bocorkan detail internal.
- Cron memverifikasi header `Authorization: Bearer ${CRON_SECRET}`.

## 9. Alur Inquiry

```ts
export async function createInquiry(input: unknown) {
  const data = inquirySchema.parse(input);

  if (data.website) throw new Error("Spam terdeteksi"); // honeypot
  await enforceRateLimit("inquiry", data.ipHash);

  return db.$transaction(async (tx) => {
    // 1. Idempotensi
    if (data.clientToken) {
      const existing = await tx.inquiry.findUnique({
        where: { clientToken: data.clientToken },
      });
      if (existing) return { ok: true, waUrl: buildWaUrlFor(existing) };
    }

    // 2. Ambil paket aktif
    const pkg = await tx.packageTemplate.findFirst({
      where: { id: data.packageId, isActive: true },
    });
    if (!pkg) return { ok: false, message: "Paket tidak tersedia." };

    // 3. Aturan bisnis
    const rules = validateInquiryRules(pkg, data); // MOQ, H-, cut-off, tanggal
    if (!rules.ok) return rules;

    // 4. Kapasitas
    const calendar = await tx.productionCalendar.findUnique({
      where: { date: data.eventDate },
    });
    if (calendar?.isClosed) return { ok: false, message: "Tanggal tersebut tutup." };

    const used = await tx.inquiry.aggregate({
      where: {
        eventDate: data.eventDate,
        status: { in: ["NEW", "CONTACTED", "QUOTED", "CONFIRMED", "DONE"] },
      },
      _sum: { quantity: true },
    });
    const max = calendar?.maxBoxes ?? (await getDefaultMaxBoxes(tx));
    if (max != null && (used._sum.quantity ?? 0) + data.quantity > max) {
      return { ok: false, message: "Kapasitas tanggal tersebut sudah penuh." };
    }

    // 5. Hitung ulang total di server
    const total = estimatePackage({
      basePrice: pkg.basePrice,
      quantity: data.quantity,
      includesPackaging: pkg.includesPackaging,
      packagingPrice: pkg.packagingPrice,
      includesDrink: pkg.includesDrink,
      drinkPrice: pkg.drinkPrice,
      withDrink: data.withDrink,
    }).total;

    // 6. Simpan
    const code = await generateInquiryCode(tx);
    const inquiry = await tx.inquiry.create({
      data: {
        code,
        clientToken: data.clientToken,
        customerName: data.customerName,
        phone: normalizePhone(data.phone),
        type: "CUSTOM_BOX",
        eventDate: new Date(data.eventDate),
        eventTime: data.eventTime,
        method: data.method,
        address: data.address,
        quantity: data.quantity,
        estimatedTotal: total,
        details: { tier: pkg.tier, preference: data.preference, addOns: data.addOns },
        consentAt: new Date(),
      },
    });

    return { ok: true, waUrl: buildWaUrlFor(inquiry) };
  }, { isolationLevel: "Serializable" });
}
```

**Catatan**

- Transaksi `Serializable` mencegah dua submit bersamaan melampaui kuota; tangkap `P2034` dan retry maksimal 3 kali.
- Bila kapasitas tidak dikonfigurasi, gunakan default dari settings; jangan menganggap tak terbatas tanpa memberi peringatan admin.
- Inquiry `CANCELLED` tidak dihitung; `DONE` tetap dihitung karena kapasitas tanggal sudah terpakai.
- Kode inquiry: `RR-YYYYMMDD-XXXX` dengan alfabet Crockford (tanpa I/O/U). Retry bila `P2002`.

## 10. Aturan Kapasitas & Tanggal

| Aturan | Implementasi |
| :--- | :--- |
| MOQ | `quantity >= pkg.minOrder` |
| Maksimum per pesanan | `pkg.maxOrderQuantity` bila diisi |
| Lead time | `eventDate >= today + pkg.leadTimeDays` |
| Cut-off | `now <= calendar.cutOffAt` bila diisi |
| Tanggal tutup | `calendar.isClosed = false` |
| Kapasitas | `used + quantity <= calendar.maxBoxes` (atau default) |
| Zona waktu | Semua perbandingan tanggal memakai `Asia/Jakarta` |

**Definisi "hari ini"**: gunakan `startOfDay` di `Asia/Jakarta`, bukan UTC, agar cut-off tidak bergeser 7 jam.

## 11. WhatsApp

```ts
export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function buildWaUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
```

- Batas pesan praktis ±1.500 karakter; potong catatan, bukan informasi inti.
- Sertakan kode inquiry agar admin dapat mencari di inbox.
- Jangan menyertakan harga satuan internal atau data admin.
- Nomor tujuan diambil dari `site_settings`, bukan hardcode.

## 12. PDF Daftar Harga

- Data disusun dari `Product` + `PackageTemplate` + `SiteSetting` melalui fungsi murni `buildPriceListData()`.
- Render dengan `@react-pdf/renderer` (`renderToBuffer`).
- PDF memuat: kop CV, alamat, kontak, tanggal berlaku, daftar produk/paket, harga, status pajak, MOQ, H-, cakupan kirim, dan catatan.
- Simpan hasil ke Blob saat admin menerbitkan versi; simpan metadata di `PriceList`.
- Route `/api/price-list/[id]` hanya menyajikan versi aktif atau versi yang diminta secara eksplisit; jangan membocorkan draft.
- Header cache: `public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800`.
- Nama file: `daftar-harga-instansi-roti-rapi-{versi}.pdf`.
- Jangan menghasilkan PDF di setiap permintaan pengunjung; generate sekali saat publish.

## 13. Gambar

- Upload melalui `/api/admin/upload` (bukan server action) untuk kontrol ukuran.
- Batas 4 MB (limit body Vercel ±4,5 MB). Klien mengompresi foto (maks 1600 px, target <2 MB) sebelum upload; server tetap memvalidasi dan menjalankan `sharp`. MIME `image/jpeg`, `image/png`, `image/webp`.
- `sharp` melakukan `rotate()`, resize lebar 1600 px, WebP kualitas 80; buat thumbnail 600 px.
- Nama file acak (`crypto.randomUUID()`), bukan nama asli.
- Simpan URL + `altText`; `altText` wajib diisi sebelum produk dipublikasikan.
- Hapus file lama dari Blob saat diganti, kecuali masih dipakai.
- Jangan memercayai ekstensi file; verifikasi MIME dan decode dengan `sharp`.

## 14. Rate Limit & Anti-Spam

| Aksi | Batas |
| :--- | :--- |
| `createInquiry` | 5 / 10 menit / IP |
| `createRfq` | 3 / jam / IP |
| Login | 5 / 15 menit / IP + email |
| Upload | 20 / jam / admin |

- Gunakan Upstash `slidingWindow`.
- Simpan hash IP dengan salt, bukan IP mentah, untuk mengurangi data pribadi.
- Honeypot `website` harus kosong.
- Tolak user-agent kosong dan payload > 100 KB.
- Jangan memakai CAPTCHA di MVP; tambahkan bila spam meningkat.

## 15. Email Notifikasi

- Kirim ke `ADMIN_NOTIFICATION_EMAIL` (atau settings) saat inquiry/RFQ baru.
- Subjek: `[RFQ] CV Contoh — 100 snack box — 20 Des 2026`.
- Isi ringkas + tautan ke `/admin/inbox/{id}`.
- Gunakan `after()` agar tidak memblokir respons; kegagalan email dicatat, tidak menggagalkan inquiry.
- Dari: `no-reply@rotirapi.com` (verifikasi domain di Resend).
- Jangan mengirim email berisi data sensitif ke alamat yang tidak dikonfigurasi.

## 16. Audit Log

- Tulis untuk: perubahan harga, status produk, settings, kalender, versi PDF, dan status inquiry.
- Simpan `entity`, `entityId`, `action`, `diff` (hanya field berubah), `userId`.
- Jangan menyimpan password, token, atau isi pesan pelanggan di audit.
- Tampilkan riwayat perubahan di halaman admin terkait (P1).

## 17. Privasi & Retensi

- `consentAt` wajib terisi; tolak permintaan tanpa consent.
- Kebijakan privasi menjelaskan tujuan, retensi, dan kontak.
- Cron harian 02.00 WIB:
  - Hapus/anonymize inquiry `DONE`/`CANCELLED` lebih dari 12 bulan.
  - Hapus audit log lebih dari 24 bulan.
  - Jangan menghapus data yang sedang dalam sengketa (tandai `adminNotes`).
- Permintaan penghapusan data: verifikasi identitas, hapus dalam 7 hari kerja, catat di audit.
- Jangan memakai data pelanggan untuk pemasaran tanpa dasar yang sah.

## 18. Cache & Revalidasi

| Perubahan | Tag |
| :--- | :--- |
| Produk/kategori/harga | `products`, `home` |
| Paket | `packages`, `home` |
| Galeri | `galleries`, `home` |
| FAQ | `faqs` |
| Pengaturan/jam/WA | `settings`, `home` |
| Kalender | `calendar` |
| PDF harga | `price-lists` |

- Panggil `revalidateTag` setelah transaksi berhasil, bukan sebelumnya.
- Jangan revalidate seluruh situs untuk perubahan kecil.
- Untuk perubahan mendesak, sediakan tombol "Publikasikan ulang" di admin.

## 19. Keamanan

- HTTPS wajib; HSTS di production.
- Cookie session: `HttpOnly`, `Secure`, `SameSite=Lax`.
- Server Action memverifikasi origin secara bawaan; jangan menonaktifkan.
- CSP: `default-src 'self'`; izinkan domain Vercel Blob, Vercel Analytics, dan Resend sesuai kebutuhan.
- Semua query lewat Prisma; raw SQL hanya untuk migrasi/index.
- Escape output; jangan memakai `dangerouslySetInnerHTML` untuk konten admin.
- Validasi file upload dan batas ukuran.
- Jangan mengekspos `DATABASE_URL`, `AUTH_SECRET`, atau token Blob ke client.
- Log tidak boleh memuat password, token, atau data pribadi lengkap.
- Backup diuji, bukan hanya dikonfigurasi.

## 20. Environment Variables

| Variabel | Lingkup | Keterangan |
| :--- | :--- | :--- |
| `DATABASE_URL` | Server | URL pooler Neon |
| `DIRECT_URL` | Server | URL langsung untuk migrasi |
| `AUTH_SECRET` | Server | Minimal 32 byte acak |
| `AUTH_URL` | Server | URL kanonik aplikasi |
| `NEXT_PUBLIC_SITE_URL` | Client | Untuk metadata/OG |
| `BLOB_READ_WRITE_TOKEN` | Server | Vercel Blob |
| `UPSTASH_REDIS_REST_URL` | Server | Rate limit |
| `UPSTASH_REDIS_REST_TOKEN` | Server | Rate limit |
| `RESEND_API_KEY` | Server | Email |
| `EMAIL_FROM` | Server | Pengirim terverifikasi |
| `ADMIN_NOTIFICATION_EMAIL` | Server | Penerima notifikasi |
| `CRON_SECRET` | Server | Proteksi cron |
| `SEED_ADMIN_EMAIL` | Server | Hanya untuk seed awal; hapus setelah dipakai |
| `SEED_ADMIN_PASSWORD` | Server | Hanya untuk seed awal; minimal 12 karakter |
| `SENTRY_DSN` | Server | Opsional |

`.env.example` hanya berisi nama variabel dan komentar, bukan nilai.

## 21. Testing Backend

- **Unit:** `pricing`, `normalizePhone`, `buildInquiryMessage`, `generateInquiryCode`, aturan tanggal.
- **Integrasi:** buat inquiry valid, duplikasi `clientToken`, kapasitas penuh, tanggal tutup, cut-off, transaksi paralel.
- **Auth:** action admin tanpa session harus gagal; role `ADMIN` tidak boleh mengelola user.
- **Upload:** MIME palsu, file >4 MB, gambar rusak.
- **PDF:** data tersusun benar; versi lama tidak aktif.
- **Cron:** retensi hanya menghapus data yang memenuhi syarat.
- Gunakan database uji terpisah; reset dengan `TRUNCATE ... CASCADE` sebelum setiap suite.

## 22. Deployment & Runbook

1. Pastikan environment production lengkap.
2. Jalankan `pnpm prisma migrate deploy`.
3. Jalankan seed idempoten (admin + settings) bila perlu.
4. Deploy aplikasi.
5. Smoke test: `/api/health`, `/`, `/katalog`, `/instansi`, login, submit inquiry uji (tandai dan hapus).
6. Periksa log error dan antrean email.
7. Verifikasi backup dan retensi.
8. Bila gagal: rollback deployment, jangan rollback migrasi yang sudah menghapus data.

**Checklist sebelum go-live**

- [ ] Domain dan HTTPS aktif.
- [ ] `AUTH_SECRET` production berbeda dari staging.
- [ ] Admin awal dibuat; password kuat; 2FA tidak termasuk MVP.
- [ ] Rate limit aktif.
- [ ] Email notifikasi teruji.
- [ ] PDF harga versi aktif benar.
- [ ] Kebijakan privasi dan consent tampil.
- [ ] Backup otomatis terverifikasi.
- [ ] Monitoring uptime aktif.
- [ ] Smoke test di HP fisik.

## 23. Indeks & Performa Query

- `Product`: `(categoryId, isAvailable, sortOrder)` untuk katalog.
- `Inquiry`: `(status, createdAt)` untuk inbox, `(eventDate, status)` untuk kapasitas.
- `Gallery`: `(category, isActive, sortOrder)`.
- `AuditLog`: `(entity, entityId)` dan `(createdAt)`.
- Pencarian nama produk memakai `pg_trgm` GIN.
- Hindari `SELECT *`; pilih field yang dibutuhkan.
- Pantau query lambat di Neon; target <100 ms untuk halaman publik.
- Jangan menambahkan cache aplikasi sebelum ada bukti query lambat.
