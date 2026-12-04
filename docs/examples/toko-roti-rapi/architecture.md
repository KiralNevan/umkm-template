# Architecture — Website Toko Roti Rapi

Dokumen ini menjelaskan arsitektur sistem untuk MVP sesuai `prd_website_toko_roti_rapi.md` v1.1. Keputusan di sini bersifat mengikat sampai ada ADR baru.

## 1. Tujuan & Batasan

**Tujuan arsitektur**

- Halaman publik cepat dan ramah SEO lokal, terutama dari Instagram/TikTok dan Google.
- Formulir menghasilkan permintaan terstruktur yang tersimpan sebelum diarahkan ke WhatsApp.
- Admin dapat memperbarui harga, foto, dan mode musiman tanpa deploy.
- Bukti dan dokumen B2G tersedia di domain sendiri.

**Batasan**

- Produk segar tanpa pengawet → kapasitas produksi harian menjadi batas utama.
- Staf admin bukan pengguna teknis → UI harus sederhana dan tahan salah input.
- Anggaran UMKM → hindari layanan mahal dan arsitektur berlebihan.
- Tanpa checkout/pembayaran di MVP.
- Mayoritas trafik berasal dari ponsel.

## 2. Ringkasan Sistem

```mermaid
flowchart LR
  P[Pengunjung] -->|HTTPS| N[Next.js 16 di Vercel]
  A[Admin] -->|HTTPS + session| N
  N -->|Prisma| DB[(PostgreSQL / Neon)]
  N -->|baca/tulis| BL[(Vercel Blob)]
  N -->|rate limit| RD[(Upstash Redis)]
  N -->|email notifikasi| RS[Resend]
  P -->|klik deep link| WA[WhatsApp admin]
  P -->|tautan keluar| EX[GrabFood / Bela Pengadaan / Maps]
```

WhatsApp **bukan API** pada MVP. Server membentuk pesan dan URL `wa.me`; pengguna yang membuka dan mengirim pesan. Ini menghindari biaya, verifikasi, dan risiko pemblokiran nomor.

## 3. Stack & Keputusan Arsitektur

| ID | Keputusan | Alasan | Alternatif yang ditolak |
| :--- | :--- | :--- | :--- |
| ADR-001 | Next.js 16 App Router | SSR/ISR untuk SEO, satu codebase frontend+backend, server action | SPA + API terpisah (lebih mahal, SEO lemah) |
| ADR-002 | PostgreSQL + Prisma | Relasional, transaksi untuk kapasitas, tipe aman | MySQL (tidak ada alasan kuat), SQLite (tidak cocok serverless) |
| ADR-003 | Admin menyatu di aplikasi | Satu deployment, satu model data, lebih murah | CMS pihak ketiga (Strapi/Sanity) menambah biaya dan sinkronisasi |
| ADR-004 | WhatsApp deep link | Tanpa biaya API, sesuai kebiasaan admin | WhatsApp Cloud API (fase lanjutan) |
| ADR-005 | Vercel + Neon + Blob | Operasional minim, preview deployment, PITR | VPS sendiri (butuh DevOps, backup manual) |
| ADR-006 | Server Action + Zod | Mutasi tipe-aman tanpa API manual | REST/GraphQL internal (overhead) |
| ADR-007 | ISR + on-demand revalidation | Konten jarang berubah, admin butuh update cepat | SSR penuh (lebih mahal), static penuh (harga basi) |
| ADR-008 | Uang integer rupiah | Menghindari galat pembulatan | Decimal/float |
| ADR-009 | Kapasitas advisory | Inquiry belum pesanan pasti; konfirmasi manual | Reservasi otomatis (risiko salah tolak) |
| ADR-010 | Tanpa payment gateway | Pesanan besar butuh konfirmasi dan DP manual | Midtrans/Xendit di MVP |

## 4. Topologi Runtime

```mermaid
flowchart TB
  subgraph Klien
    B[Browser mobile/desktop]
  end
  subgraph Vercel
    E[Edge/CDN]
    S[Next.js Server]
    C[Cron Jobs]
  end
  subgraph Data
    DB[(Neon Postgres)]
    BL[(Blob Storage)]
    RD[(Upstash Redis)]
  end
  B --> E --> S
  S --> DB
  S --> BL
  S --> RD
  C --> DB
  C --> BL
  S -->|Resend API| MAIL[Email admin]
```

- **Region:** pilih region Singapura/Jakarta terdekat untuk menekan latensi.
- **Tidak ada queue** di MVP. Email dan PDF harus selesai < 10 detik; jika tidak, pindahkan ke cron.
- **Tidak ada worker terpisah.** Semua logika ada di server action/route handler.

## 5. Strategi Rendering & Cache

| Route | Strategi | Cache tag | Catatan |
| :--- | :--- | :--- | :--- |
| `/` | ISR 1 jam | `home`, `products`, `galleries` | Revalidasi saat admin mengubah konten unggulan |
| `/katalog` | Dynamic (searchParams) + data cache | `products`, `categories` | Filter/pencarian di server; data produk di-cache |
| `/pesan-paket` | Static shell + data dinamis | `packages`, `calendar` | Ketersediaan dihitung per permintaan |
| `/galeri-acara` | ISR 1 jam | `galleries` | Filter kategori via query param |
| `/instansi` | ISR 1 jam | `settings`, `price-lists` | PDF di-cache di Blob |
| `/faq` | ISR 1 jam | `faqs` | |
| `/tentang` | ISR 24 jam | `settings` | |
| `/kebijakan-privasi` | Static | — | Berubah jarang |
| `/admin/*` | Dynamic, `no-store` | — | Wajib login |
| `/api/price-list/[id]` | Route handler | — | Menyajikan PDF dari Blob |
| `/sitemap.xml`, `/robots.txt` | Generated | — | Metadata route |

**Aturan invalidasi:** setiap server action yang mengubah data memanggil `revalidateTag` untuk tag terkait. Jangan mengandalkan waktu tunggu ISR untuk perubahan harga.

## 6. Data & Storage

- **PostgreSQL** menyimpan kategori, produk, paket, galeri, FAQ, inquiry, kalender produksi, pengaturan, pengguna, harga PDF, dan audit log.
- **Vercel Blob** menyimpan foto produk, galeri, dan PDF harga. Nama file memakai hash agar aman dan cache-friendly.
- **Upstash Redis** hanya untuk rate limit dan idempotensi login; bukan sumber data.
- **Tidak ada data pelanggan di localStorage** selain draft form yang tidak sensitif.

## 7. Alur Kunci

### 7.1 Simulasi Paket → WhatsApp

```mermaid
sequenceDiagram
  participant U as Pengguna
  participant F as Form (client)
  participant S as Server Action
  participant D as PostgreSQL
  participant W as WhatsApp

  U->>F: Isi tier, jumlah, tanggal, data
  F->>F: Estimasi lokal (pure function)
  U->>F: Klik "Kirim Pesanan"
  F->>S: submit + clientToken
  S->>S: Validasi Zod + aturan MOQ/H-/cut-off
  S->>D: Cek kapasitas (transaksi)
  alt kapasitas tersedia
    S->>D: Simpan inquiry + kode
    S-->>F: { ok, waUrl }
    F->>W: Buka wa.me dengan pesan terformat
  else penuh/tutup
    S-->>F: { error, alasan }
    F->>U: Tampilkan alternatif tanggal/WA
  end
```

### 7.2 RFQ Instansi

1. Pengguna mengirim form RFQ.
2. Server memvalidasi, menyimpan `Inquiry` tipe `RFQ`, dan mencatat consent.
3. Email notifikasi dikirim ke admin (Resend).
4. Pengguna melihat halaman sukses dengan estimasi respons 1×24 jam kerja.
5. Admin menindaklanjuti dari inbox dan mengubah status.

### 7.3 Admin Mengubah Harga

1. Admin menyimpan form produk.
2. Server action memvalidasi, menulis perubahan, dan mencatat audit log.
3. `revalidateTag('products')` dan `revalidateTag('home')` dipanggil.
4. Halaman publik menampilkan harga baru pada permintaan berikutnya.

## 8. Keamanan

**Batas kepercayaan**

- Publik: form simulator dan RFQ; tidak boleh membaca data inquiry.
- Admin: session login; hanya boleh mengakses data sesuai role.
- Sistem: kredensial database, Blob, Redis, dan email tidak pernah dikirim ke klien.

| Ancaman | Kontrol |
| :--- | :--- |
| Spam form | Rate limit per IP, honeypot, validasi nomor telepon, consent |
| Injeksi SQL | Prisma parameterized query; tidak ada raw SQL dari input |
| XSS | React escaping, sanitasi konten admin, CSP |
| CSRF | Server Action origin check, cookie `SameSite=Lax`, method POST |
| Brute force login | Rate limit, Argon2id, pesan error generik, session 8 jam |
| Upload berbahaya | Validasi MIME + ukuran, konversi ulang dengan `sharp`, nama acak |
| Akses admin bocor | Cek session di layout admin dan setiap action, bukan hanya middleware |
| Overbooking | Cek kapasitas dalam transaksi `Serializable` + retry |
| Kebocoran data | Minimalisasi data, retensi 12 bulan, akses berbasis role, audit |

**Header wajib:** HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, dan CSP yang mengizinkan hanya domain yang dipakai.

## 9. Lingkungan & Deployment

| Lingkungan | Database | URL | Tujuan |
| :--- | :--- | :--- | :--- |
| Local | Neon branch / Postgres lokal | `localhost:3000` | Development |
| Preview | Neon branch per PR | `*.vercel.app` | Review desain & QA |
| Staging | Neon branch tetap | `staging.rotirapi.com` | UAT pemilik |
| Production | Neon primary | `rotirapi.com` | Publik |

**Pipeline**

1. PR → lint, typecheck, unit test, build.
2. Preview deployment otomatis.
3. Merge ke `main` → migrasi database (`prisma migrate deploy`) → deploy production.
4. Smoke test: `/`, `/katalog`, `/instansi`, login admin, kirim inquiry uji.
5. Rollback: redeploy commit sebelumnya; migrasi dibuat *backward compatible* bila memungkinkan.

## 10. Observability

- **Vercel Logs** untuk error server dan durasi server action.
- **Sentry (opsional)** untuk error tracking bila anggaran memungkinkan.
- **Vercel Analytics + Speed Insights** untuk Core Web Vitals.
- **Google Search Console** untuk query lokal dan indexing.
- **Uptime monitor** (Better Stack free) untuk `/` dan `/api/health`.
- **Audit log admin** untuk perubahan harga, status, dan pengaturan.

## 11. Backup & Disaster Recovery

- Neon PITR sesuai paket; aktifkan retensi minimal 7 hari.
- Backup logis harian (`pg_dump`) ke Blob/R2, retensi 30 hari, melalui GitHub Action terjadwal.
- Uji restore satu kali sebelum peluncuran dan setiap kuartal.
- File Blob tidak di-backup terpisah; PDF harga dapat diregenerasi, foto asli disimpan pemilik.
- RTO target 4 jam, RPO 24 jam untuk MVP.

## 12. Estimasi Biaya Bulanan

| Layanan | Perkiraan |
| :--- | :--- |
| Vercel Pro | US$20 |
| Neon (paket kecil) | US$0–19 |
| Vercel Blob | US$1–3 |
| Upstash Redis | US$0–10 |
| Resend | US$0 (kuota gratis) |
| Domain | ±US$12/tahun |
| **Total** | **±US$25–55/bulan** |

Angka ini perkiraan untuk perencanaan; verifikasi harga terbaru sebelum kontrak.

## 13. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Kapasitas dapur terlampaui | Pesanan tidak bisa dipenuhi | Kuota harian, cut-off, konfirmasi manual, disclaimer |
| Harga basi antar kanal | Komplain pelanggan | Satu sumber harga, tanggal berlaku, audit log |
| Staf tidak memakai CMS | Konten mati | Pelatihan, UI minimal, buku panduan, akses dari HP |
| Foto terlalu besar | LCP lambat | Kompresi otomatis, batas upload, audit performa |
| Nomor WA dibanjiri | Admin kewalahan | Kualifikasi form, jam respons, pemisahan nomor |
| Klaim legal/pajak salah | Risiko reputasi & kepatuhan | Verifikasi dokumen, tampilkan hanya yang disetujui |
| Lonjakan musiman | Server/dapur kewalahan | Cache, kuota pre-order, mode musiman |
| Ketergantungan Vercel | Biaya naik | Arsitektur standar Next.js, database portabel, dokumentasi migrasi |

## 14. Jalur Scaling

1. **Fase 1 (MVP):** satu instance Next.js, satu database, Blob.
2. **Fase 2:** WhatsApp Cloud API, queue email/PDF, dashboard laporan.
3. **Fase 3:** akun pelanggan, pembayaran DP, integrasi kurir, multi-outlet.
4. **Fase 4:** read replica dan CDN gambar khusus bila trafik meningkat.

Yang **tidak** perlu dilakukan sekarang: microservices, Kubernetes, event bus, atau data warehouse.
