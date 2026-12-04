# TODO — Website Toko Roti Rapi

Tracker tunggal untuk seluruh pekerjaan MVP. Sumber detail: `plans/` di root repositori. Dokumen ini adalah arsip contoh instance Toko Roti Rapi; template memakai `docs/BRANDING.md`, `docs/MODULES.md`, dan `docs/DEPLOY.md`.

**Terakhir diperbarui:** 3 Desember 2026
**Status proyek:** Perencanaan selesai, implementasi belum dimulai.

## Cara Memakai

1. Kerjakan sesuai milestone dan dependensi; jangan lompat ke M2 sebelum M0 selesai.
2. Centang `[x]` hanya jika kriteria di plan terkait terpenuhi dan bukti pengujian ada.
3. Tambahkan tanggal/PR di akhir baris saat selesai, contoh: `— 2026-12-10, PR #12`.
4. Jangan menghapus atau menomori ulang task ID. Untuk pekerjaan baru, tambahkan sufiks (`M2-SIM-12`).
5. Jika keputusan bisnis berubah, perbarui plan, PRD, dan TODO pada PR yang sama.
6. Satu PR idealnya menyelesaikan satu kelompok task, bukan seluruh milestone.

**Legenda:** `[ ]` belum · `[x]` selesai · `[~]` sedang dikerjakan · `[!]` blocked
**Prioritas:** P0 wajib MVP · P1 disarankan · P2 pasca-launch

## 1. Status Milestone

| Milestone | Cakupan | Status | Gate |
| :--- | :--- | :--- | :--- |
| **M0 Foundation** | Repo, auth, database, design shell, CI | In progress — 12/17 selesai, 2 sebagian | CI hijau, staging bisa login |
| **M1 Public Content** | Katalog, galeri, operasional, FAQ, SEO, beranda | In progress - halaman publik utama selesai; konten & audit menunggu | Halaman publik tampil di staging |
| **M2 Conversion** | Kalender, simulator, WhatsApp, instansi/RFQ, PDF | Not started | Inquiry + RFQ end-to-end |
| **M3 Admin** | CMS, inbox, settings, privasi, login Google admin | In progress - CMS 11/12, settings 6/7, privasi 3/9; inbox menyusul | Staf dapat operasional tanpa developer |
| **M4 Launch** | Hardening, UAT, pelatihan, go-live | Not started | Checklist launch selesai |

## 2. Blocker Bisnis (harus dikonfirmasi pemilik)

| ID | Keputusan | Memblokir | Pemilik | Status |
| :--- | :--- | :--- | :--- | :--- |
| B-01 | MOQ dan H- per jenis paket | 02, 03, 06, 13 | Pemilik | Open |
| B-02 | Kapasitas maksimum per tanggal | 02, 12 | Pemilik | Open |
| B-03 | Harga tier final, termasuk dus dan air (ref. daftar 23/01/2026: snack box Rp8.300–Rp19.400) | 02, 03, 13 | Pemilik | Open |
| B-04 | Status pajak final per produk | 06, 13 | Pemilik | Open |
| B-05 | Jam buka final (14.30 vs 15.00/Minggu) | 07 | Pemilik | Open |
| B-06 | Nomor WhatsApp dan PIC instansi | 03, 06, 10 | Pemilik | Open |
| B-07 | Dokumen legal: NIB/NPWP/halal/PIRT | 06, 13 | Pemilik | Open |
| B-08 | Domain dan email resmi | 06, 10, 14 | Pemilik | Open |
| B-09 | Izin menampilkan angka/testimoni/klien | 06, 16 | Pemilik | Open |
| B-10 | Aset foto resolusi tinggi | 01, 05, 16 | Pemilik | Open |
| B-11 | Apakah gratis ongkir berlaku di luar Bela Pengadaan | 06 | Pemilik | Open |
| B-12 | Metode pembayaran yang benar-benar diterima | 07 | Pemilik | Open |

- [ ] B-01 s.d. B-06 terjawab dan dicatat di PRD.
- [ ] B-07 s.d. B-12 terjawab dan dicatat di PRD.
- [ ] Semua nilai `TODO_CONFIRM` di seed diganti nilai final.
- [ ] Pemilik menandatangani persetujuan konten/klaim.

---

## 3. M0 — Foundation

Plan: [`plans/00-foundation.md`](../../../plans/00-foundation.md)

- [x] **M0-01** Inisialisasi repo, `pnpm`, dan versi Node yang dikunci. — Node 24.15, pnpm 12.25.1, branch `feat/foundation`.
- [x] **M0-02** Scaffold Next.js 16 App Router + TypeScript strict. — Next 16.4.6, React 19.3.
- [x] **M0-03** Pasang Tailwind 4 dan token dari `design.md`. — token warna, font, radius, shadow.
- [~] **M0-04** Inisialisasi shadcn/ui; tambahkan Button, Input, Label, Card, Badge, Dialog, Accordion. — Button/Input/Label/Card/Badge selesai; Dialog/Accordion menyusul di M1.
- [x] **M0-05** Konfigurasi ESLint, Prettier, dan script `lint`/`typecheck`. — `pnpm lint` dan `pnpm typecheck` lulus.
- [x] **M0-06** Buat `lib/env.ts` dengan validasi Zod.
- [x] **M0-07** Inisialisasi Prisma, tulis skema, jalankan migrasi awal. — Prisma 7, migrasi `20261203085038_init` diterapkan.
- [x] **M0-08** Buat `lib/db.ts` singleton dan `/api/health`. — health mengembalikan `database: ok`.
- [x] **M0-09** Konfigurasi Auth.js, halaman login, proteksi `/admin`. — login manual dengan seed berhasil.
- [x] **M0-10** Buat layout publik (header/footer/skip link) dan layout admin.
- [x] **M0-11** Seed 8 kategori, settings default, dan satu user `OWNER`. — `pnpm db:seed` berhasil.
- [x] **M0-12** Konfigurasi Vitest, Testing Library, dan Playwright. — Vitest 3 test lulus; Playwright 2 E2E lulus setelah browser diinstal.
- [~] **M0-13** Buat GitHub Actions: lint, typecheck, test, build. — workflow dibuat; belum dieksekusi karena repo belum memiliki remote.
- [ ] **M0-14** Deploy staging; uji health, login, dan logout. — **blocked:** butuh akses Vercel/Neon.
- [x] **M0-15** Tulis README cara menjalankan proyek.
- [ ] **M0-16** Review `design-references.md` dan pilih arah visual (A/B/C/hibrida).
- [ ] **M0-17** Buat moodboard 2×2 dan setujui bersama pemilik.

**Gate M0:** CI hijau · staging aktif · login/logout lulus · migrasi dan seed berhasil.

**Verifikasi M0 (3 Desember 2026):**

- `pnpm lint` — lulus
- `pnpm typecheck` — lulus
- `pnpm test` — 3 test lulus
- `pnpm test:e2e` — 2 test lulus
- `pnpm build` — lulus (13 route)
- `pnpm db:seed` — admin `admin@rotirapi.local` dibuat
- `/api/health` — `{ ok: true, database: "ok" }`
- Login/logout admin — berhasil manual + redirect E2E

---

## 4. M1 — Public Content

### 4.1 Katalog Produk (01)

Plan: [`plans/01-katalog-produk.md`](../../../plans/01-katalog-produk.md)

- [~] **M1-CAT-01** Finalisasi delapan kategori dan slug bersama pemilik. — Delapan kategori sudah di seed; konfirmasi pemilik belum.
- [x] **M1-CAT-02** Buat query `getCategories`/`getProducts` + DTO.
- [x] **M1-CAT-03** Buat `CategoryChips`, `SearchInput`, `ProductCard`, `ProductGrid`.
- [x] **M1-CAT-04** Implementasikan `/katalog` dengan `searchParams` dan URL state.
- [x] **M1-CAT-05** Tambahkan metadata dan canonical.
- [x] **M1-CAT-06** Tambahkan empty/loading/error state.
- [~] **M1-CAT-07** Unit test filter, format harga, dan status produk. — Format harga diuji; filter/status belum.
- [~] **M1-CAT-08** E2E filter + pencarian + buka ulang URL. — Diuji manual; belum jadi test otomatis.
- [~] **M1-CAT-09** Audit aksesibilitas, responsivitas, dan performa 100 produk. — Responsif dicek; audit penuh belum.

### 4.2 Rute GrabFood (04)

Plan: [`plans/04-rute-grabfood.md`](../../../plans/04-rute-grabfood.md)

- [x] **M1-GRB-01** Tambahkan setting `links.grabFood` + validasi URL.
- [x] **M1-GRB-02** Tampilkan tombol hanya untuk produk `READY` dan tersedia.
- [x] **M1-GRB-03** Tambahkan catatan perbedaan harga.
- [ ] **M1-GRB-04** Tambahkan event analytics `click_grabfood`.
- [~] **M1-GRB-05** Uji URL kosong/invalid dan pembukaan tab baru. — Fallback ke WhatsApp sudah ada; uji terarah belum.

### 4.3 Galeri Acara (05)

Plan: [`plans/05-galeri-acara.md`](../../../plans/05-galeri-acara.md)

- [~] **M1-GAL-01** Finalisasi kategori dan contoh konten. — Kategori selesai; contoh masih 1 item.
- [x] **M1-GAL-02** Buat query `getGalleries` + DTO.
- [x] **M1-GAL-03** Buat grid, kartu, dan filter kategori.
- [x] **M1-GAL-04** Buat lightbox aksesibel (fokus, Esc, panah).
- [x] **M1-GAL-05** Integrasikan CTA WhatsApp dengan nama paket.
- [x] **M1-GAL-06** Tambahkan metadata, badge musiman, dan empty state.
- [~] **M1-GAL-07** Uji dengan 30+ gambar dan gambar lambat. — Baru 1 gambar; uji beban belum.

### 4.4 Operasional & Lokasi (07)

Plan: [`plans/07-operasional-lokasi.md`](../../../plans/07-operasional-lokasi.md)

- [ ] **M1-OPS-01** Konfirmasi jam buka final dan hari libur.
- [x] **M1-OPS-02** Tambahkan settings `hours`, `payments`, `contact`.
- [x] **M1-OPS-03** Implementasikan `getOpenStatus` + unit test batas jam.
- [x] **M1-OPS-04** Buat `OpenStatusBadge`, `HoursTable`, `LocationCard`, `PaymentMethods`.
- [~] **M1-OPS-05** Tambahkan peta statis + tautan Google Maps. — Tautan Maps selesai; peta statis belum.
- [~] **M1-OPS-06** Pastikan NAP konsisten dan schema `LocalBusiness`. — NAP & schema selesai; domain final belum.
- [~] **M1-OPS-07** Uji timezone, JS mati, dan aksesibilitas status. — Unit test timezone lulus; uji JS mati belum.

### 4.5 FAQ Publik (15)

Plan: [`plans/15-faq-publik.md`](../../../plans/15-faq-publik.md)

- [~] **M1-FAQ-01** Kumpulkan 15–20 pertanyaan dari admin/WA. — Baru 1 pertanyaan.
- [ ] **M1-FAQ-02** Finalisasi jawaban bersama pemilik.
- [x] **M1-FAQ-03** Buat halaman `/faq` dan akordeon aksesibel.
- [x] **M1-FAQ-04** Integrasikan CMS (plan 08).
- [x] **M1-FAQ-05** Tambahkan schema `FAQPage` dan metadata.
- [~] **M1-FAQ-06** Tambahkan filter kategori dan CTA WhatsApp. — Dikelompokkan per kategori; filter chip belum.
- [~] **M1-FAQ-07** Uji keyboard, Rich Results, dan konsistensi jawaban. — Keyboard native; Rich Results belum.

### 4.6 SEO & Structured Data (14)

Plan: [`plans/14-seo-structured-data.md`](../../../plans/14-seo-structured-data.md)

- [~] **M1-SEO-01** Kunci domain dan NAP. — NAP konsisten; domain final belum.
- [~] **M1-SEO-02** Buat helper `buildMetadata`. — Metadata inline per halaman; helper belum.
- [x] **M1-SEO-03** Tambahkan metadata unik per halaman.
- [x] **M1-SEO-04** Tambahkan JSON-LD `Bakery` dan `FAQPage`.
- [x] **M1-SEO-05** Buat `sitemap.ts` dan `robots.ts`.
- [x] **M1-SEO-06** Buat OG image default. — `public/images/og-default.webp`.
- [ ] **M1-SEO-07** Verifikasi Google Search Console.
- [ ] **M1-SEO-08** Perbarui tautan di GBP, Instagram, TikTok, Linktree.
- [~] **M1-SEO-09** Uji Rich Results dan audit canonical/duplikasi. — Canonical selesai; Rich Results belum.

### 4.7 Beranda & Tentang (16)

Plan: [`plans/16-beranda-tentang.md`](../../../plans/16-beranda-tentang.md)

- [~] **M1-HOME-01** Pilih foto hero, produk, dan suasana toko. — Hero dipilih; foto suasana toko belum.
- [~] **M1-HOME-02** Finalisasi copy hero dan timeline tiga generasi. — Copy hero selesai; timeline belum.
- [~] **M1-HOME-03** Verifikasi klaim trust bar (halal, tanpa pengawet). — Perlu konfirmasi pemilik.
- [ ] **M1-HOME-04** Kumpulkan testimoni yang disetujui.
- [~] **M1-HOME-05** Buat hero, trust bar, teaser simulator, band B2G, testimoni. — Testimoni belum.
- [~] **M1-HOME-06** Susun halaman Beranda dan Tentang. — Struktur selesai; konten final belum.
- [x] **M1-HOME-07** Tambahkan metadata dan schema.
- [~] **M1-HOME-08** Optimalkan gambar hero dan uji LCP. — Hero 164 KB; LCP belum diukur.

### 4.8 Aset Visual

- [ ] **M1-AST-01** Pilih foto final dari `assets/` dan catat pilihannya.
- [ ] **M1-AST-02** Minta versi asli tanpa watermark + izin foto (terutama foto dengan nama/orang).
- [ ] **M1-AST-03** Optimalkan foto terpilih ke WebP <200 KB dan isi `alt` deskriptif.
- [ ] **M1-AST-04** Verifikasi keberlakuan daftar harga 23/01/2026 dan perbarui PRD/seed.
- [ ] **M1-AST-05** Minta file video asli dari pemilik (lihat `assets/raw/video/README.md`).

**Gate M1:** Seluruh halaman publik tampil di staging · LCP <2,5 s · metadata/schema valid · konten disetujui.

**Verifikasi katalog (3 Desember 2026):**

- `/katalog` menampilkan 1 produk (`Roti Sobek Klasik`) dengan foto dan harga.
- Filter `?kategori=roti` menampilkan produk; `?kategori=basahan` menampilkan empty state.
- Pencarian `?q=sobek` menemukan produk.
- Tombol GrabFood mengarah ke URL yang benar.
- Kategori Parcel tersembunyi saat mode musiman nonaktif.
- Galeri: 1 item tampil; lightbox dan CTA WhatsApp berfungsi.
- FAQ: 1 pertanyaan tampil; schema `FAQPage` ada di HTML.
- Tentang: jam, status buka, alamat, pembayaran, dan tautan Maps tampil.
- Beranda: produk dan galeri dari CMS tampil; schema `Bakery` ada.
- `sitemap.xml` dan `robots.txt` → 200; OG image `og-default.webp` tersedia.

---

## 5. M2 — Conversion

### 5.1 Kalender Kapasitas (12)

Plan: [`plans/12-kalender-kapasitas.md`](../../../plans/12-kalender-kapasitas.md)

- [~] **M2-CAL-01** Finalisasi model `ProductionCalendar` dan settings kapasitas. - Struktur selesai; nilai kuota final menunggu pemilik.
- [x] **M2-CAL-02** Buat query `getCapacity` + agregasi inquiry aktif. - `getCapacityRange`, `getAvailability`, status NEW-DONE.
- [x] **M2-CAL-03** Buat tampilan kalender bulanan admin. - `/admin/kalender` dengan ringkasan dan indikator.
- [x] **M2-CAL-04** Buat form edit tanggal (kuota, tutup, cut-off, catatan). - `/admin/kalender/[date]`.
- [x] **M2-CAL-05** Implementasikan mode musiman dan banner. - Banner header, kategori musiman, pengaturan.
- [x] **M2-CAL-06** Integrasikan kapasitas ke simulator. - Cek real-time + validasi ulang server.
- [x] **M2-CAL-07** Tambahkan peringatan dashboard. - Inquiry menua, overbooked, tanpa kuota.
- [x] **M2-CAL-08** Tambahkan audit log perubahan. - CREATE/UPDATE/DELETE ProductionCalendar.
- [~] **M2-CAL-09** Uji konkurensi dan penurunan kuota di bawah pemakaian. - Transaksi serializable + P2034; uji beban bersamaan belum.
- [x] **M2-CAL-10** Tulis prosedur operasional kalender. - `PANDUAN-ADMIN.md` bagian Kalender Kapasitas.

### 5.2 Simulator Paket (02)

Plan: [`plans/02-simulator-paket.md`](../../../plans/02-simulator-paket.md)

- [~] **M2-SIM-01** Konfirmasi MOQ, H-, harga tier, dan kapasitas. - Nilai masih data CMS/placeholder; menunggu pemilik.
- [x] **M2-SIM-02** Pastikan field `packagingPrice`/`drinkPrice` tersedia.
- [x] **M2-SIM-03** Implementasikan `estimatePackage` + unit test. - 4 unit test.
- [x] **M2-SIM-04** Implementasikan `getAvailability`. - Termasuk alternatif tanggal.
- [x] **M2-SIM-05** Buat stepper, tier card, preference, quantity, date field.
- [~] **M2-SIM-06** Implementasikan URL state + Suspense. - URL `?paket=` selesai; halaman dinamis tanpa Suspense.
- [x] **M2-SIM-07** Integrasikan `createInquiry`.
- [~] **M2-SIM-08** Tambahkan ringkasan, sticky bar, dan disclaimer isian. - Ringkasan sticky desktop + disclaimer; bar mobile belum.
- [x] **M2-SIM-09** Tambahkan loading/error/capacity notice.
- [~] **M2-SIM-10** Audit aksesibilitas dan mobile. - Keyboard/label/responsif dicek manual; audit pembaca layar penuh belum.
- [~] **M2-SIM-11** E2E happy path dan jalur gagal. - Happy path Playwright lulus; jalur gagal diuji manual/unit.

### 5.3 Rekap WhatsApp (03)

Plan: [`plans/03-rekap-whatsapp.md`](../../../plans/03-rekap-whatsapp.md)

- [x] **M2-WA-01** Finalisasi skema Zod inquiry.
- [x] **M2-WA-02** Implementasikan `normalizePhone`, `buildInquiryMessage`, `buildWaUrl` + test. - 7 unit test.
- [x] **M2-WA-03** Implementasikan `createInquiry` dengan transaksi dan idempotensi. - Serializable + clientToken.
- [x] **M2-WA-04** Tambahkan rate limit, honeypot, dan consent. - Upstash opsional + fallback memori.
- [x] **M2-WA-05** Integrasikan tombol, state pending, dan fallback salin pesan.
- [~] **M2-WA-06** Tambahkan logging korelasi dan analytics. - Error logging ada; event analytics belum.
- [ ] **M2-WA-07** Uji pesan di WhatsApp Android, iOS, dan Web. - Belum diuji di perangkat nyata.

### 5.4 Halaman Instansi & RFQ (06)

Plan: [`plans/06-halaman-instansi-rfq.md`](../../../plans/06-halaman-instansi-rfq.md)

- [~] **M2-RFQ-01** Kumpulkan dan verifikasi dokumen legal/pajak. - Data dari settings; dokumen asli belum diverifikasi.
- [~] **M2-RFQ-02** Finalisasi konten, bukti, dan angka pengadaan. - Konten aman tanpa klaim; bukti/angka menunggu pemilik.
- [x] **M2-RFQ-03** Buat skema Zod dan action `createRfq`.
- [x] **M2-RFQ-04** Buat halaman `/instansi` dan form RFQ.
- [x] **M2-RFQ-05** Integrasikan kartu unduh PDF harga.
- [~] **M2-RFQ-06** Integrasikan email notifikasi admin. - Resend siap; belum diuji tanpa API key.
- [x] **M2-RFQ-07** Buat halaman sukses dan error. - Panel sukses + kode referensi.
- [x] **M2-RFQ-08** Tambahkan rate limit, honeypot, dan consent.
- [x] **M2-RFQ-09** Tambahkan FAQ pengadaan. - 4 pertanyaan + schema FAQPage.
- [x] **M2-RFQ-10** E2E RFQ sampai inbox admin. - Playwright lulus.

### 5.5 Daftar Harga PDF (13)

Plan: [`plans/13-daftar-harga-pdf.md`](../../../plans/13-daftar-harga-pdf.md)

- [~] **M2-PDF-01** Finalisasi data wajib di PDF. - Field wajib ada; persetujuan pemilik belum.
- [x] **M2-PDF-02** Buat `buildPriceListData` + validasi.
- [x] **M2-PDF-03** Buat template PDF dan uji rendering/font. - A4 1 halaman valid, Helvetica.
- [x] **M2-PDF-04** Buat action publish + versioning. - Snapshot JSON, hanya satu aktif.
- [x] **M2-PDF-05** Buat route unduhan PDF. - `/api/price-list/[id]`.
- [x] **M2-PDF-06** Buat halaman admin versi harga. - `/admin/harga`.
- [x] **M2-PDF-07** Integrasikan kartu unduhan di `/instansi`.
- [x] **M2-PDF-08** Tambahkan peringatan kedaluwarsa.
- [~] **M2-PDF-09** Uji PDF di HP, Chrome, Safari, dan Adobe Reader. - Chrome desktop + header PDF valid; perangkat lain belum.
- [x] **M2-PDF-10** Tulis prosedur penerbitan versi. - `PANDUAN-ADMIN.md` bagian Daftar Harga.

**Gate M2:** Inquiry dan RFQ tersimpan · pesan WA benar · kapasitas dihormati · PDF aktif dan bertanggal.

---

## 6. M3 — Admin

### 6.1 CMS Admin (08)

Plan: [`plans/08-cms-admin.md`](../../../plans/08-cms-admin.md)

- [x] **M3-CMS-01** Finalisasi skema validasi produk/paket/galeri/FAQ. — Empat skema Zod selesai + unit test.
- [x] **M3-CMS-02** Buat layout admin + proteksi session.
- [x] **M3-CMS-03** Buat dashboard ringkas. — Count produk, inquiry baru, RFQ bulan ini, tanggal penuh.
- [x] **M3-CMS-04** Buat daftar dan form produk. — List, filter, tambah, edit, hapus, toggle status.
- [x] **M3-CMS-05** Buat route upload + kompresi klien + `sharp` + Blob. — Fallback lokal `public/uploads` untuk dev; Blob siap jika token diisi.
- [x] **M3-CMS-06** Buat CRUD paket. — List, tambah, edit, hapus, toggle aktif, validasi unik jenis+tier.
- [x] **M3-CMS-07** Buat CRUD galeri dan FAQ. — Galeri dengan upload, FAQ dengan kategori/urutan.
- [x] **M3-CMS-08** Buat toggle kategori musiman. — Toggle musiman dan aktif di `/admin/kategori`.
- [x] **M3-CMS-09** Buat audit log dan tampilan riwayat. — Halaman `/admin/audit` menampilkan 100 log terakhir.
- [x] **M3-CMS-10** Tambahkan revalidate tag setelah mutasi.
- [~] **M3-CMS-11** Uji role, akses, validasi, dan upload berbahaya. — CRUD, upload, kategori, dan validasi diuji manual + unit schema; uji file berbahaya otomatis belum.
- [x] **M3-CMS-12** Tulis panduan admin satu halaman. — `PANDUAN-ADMIN.md`.

### 6.2 Inbox & Log Inquiry (09)

Plan: [`plans/09-inbox-inquiry.md`](../../../plans/09-inbox-inquiry.md)

- [x] **M3-INB-01** Finalisasi state machine dan hak akses. - Maju, batal, DONE hanya dari CONFIRMED.
- [x] **M3-INB-02** Buat query daftar/detail + DTO.
- [x] **M3-INB-03** Buat daftar dengan filter, pencarian, pagination.
- [x] **M3-INB-04** Buat detail dan form perubahan status.
- [x] **M3-INB-05** Tambahkan tautan WhatsApp cepat.
- [x] **M3-INB-06** Buat ekspor CSV yang aman. - Escape kutip + formula injection + audit.
- [x] **M3-INB-07** Tambahkan audit log dan penanda inquiry lama.
- [~] **M3-INB-08** Uji dengan 100+ inquiry. - Diuji dengan 2 inquiry + pagination; beban 100+ belum.
- [~] **M3-INB-09** Audit akses, retensi, dan CSV injection. - Auth + escape + cron ada; uji penetrasi belum.

### 6.3 Pengaturan Situs (10)

Plan: [`plans/10-pengaturan-situs.md`](../../../plans/10-pengaturan-situs.md)

- [x] **M3-SET-01** Definisikan key dan skema Zod.
- [x] **M3-SET-02** Buat `getSettings` + default aman.
- [x] **M3-SET-03** Buat halaman pengaturan per bagian. — Kontak, jam, tautan, musiman, kapasitas, legal, pembayaran.
- [x] **M3-SET-04** Buat action update + audit + revalidate.
- [~] **M3-SET-05** Tambahkan preview dan validasi URL/nomor/jam. — Validasi selesai; preview tautan belum.
- [x] **M3-SET-06** Uji perubahan end-to-end. — Ubah telepon → footer publik berubah; dikembalikan ke nilai awal.
- [x] **M3-SET-07** Dokumentasikan di panduan admin.

### 6.4 Privasi & Consent (11)

Plan: [`plans/11-privasi-consent.md`](../../../plans/11-privasi-consent.md)

- [~] **M3-PRV-01** Susun kebijakan privasi dan kontak privasi. — Draf diperluas; review pemilik belum.
- [x] **M3-PRV-02** Tambahkan `consentVersion` ke skema. — Migrasi `add_inquiry_consent_version`.
- [x] **M3-PRV-03** Buat halaman kebijakan + tautan footer/form.
- [x] **M3-PRV-04** Tambahkan checkbox dan validasi di semua form. — Simulator dan RFQ menyimpan consentAt + versi.
- [x] **M3-PRV-05** Buat cron retensi + proteksi secret. — `/api/cron/retention` + `vercel.json`.
- [x] **M3-PRV-06** Buat prosedur penghapusan manual. — Prosedur ada di PANDUAN-ADMIN.md bagian Privasi dan Retensi.
- [x] **M3-PRV-07** Audit analytics agar tidak mengirim PII. — Belum ada analytics pihak ketiga; tidak ada PII terkirim.
- [ ] **M3-PRV-08** Uji cron di staging.
- [ ] **M3-PRV-09** Review kebijakan oleh pemilik.

### 6.5 Login Google & Akun Pelanggan (17)

Plan: [`plans/17-login-google-dan-akun-pelanggan.md`](../../../plans/17-login-google-dan-akun-pelanggan.md)

- [~] **M3-AUTH-01** Perbaiki `requireAdminSession` agar memeriksa role + `isActive`; test regresi `CUSTOMER` ditolak. — Role dan isActive dicek; Role.CUSTOMER belum ada (plan 17).
- [ ] **M3-AUTH-02** Tambah env Google, OAuth client, dan consent screen (local/staging).
- [ ] **M3-AUTH-03** Update skema: `Role.CUSTOMER`, `passwordHash` nullable, `googleSub`, `image`, `emailVerified`, default role `CUSTOMER`; migrasi.
- [ ] **M3-AUTH-04** Tambah provider Google + callback + audit login.
- [ ] **M3-AUTH-05** Tambah tombol Google di `/admin/login` dan penanganan akun non-admin.
- [ ] **M3-AUTH-06** Uji login admin Google + credentials di staging; dokumentasikan rollback.

**Gate M3:** Staf dapat mengubah harga, foto, kapasitas, dan menindaklanjuti inquiry tanpa developer.

**Verifikasi M3 produk (3 Desember 2026):**

- Tambah produk `Roti Sobek Klasik` — berhasil, slug otomatis.
- Upload foto — berhasil, dikompres ke WebP ±95 KB.
- Edit produk + ganti foto — berhasil.
- Audit log `CREATE`/`UPDATE` tercatat di database.
- Harga `Rp5.000–Rp6.000`, kategori Roti, status Tersedia tampil di daftar.
- Tambah paket `Paket Snack Box Standar` — berhasil, tier Standar Rp12.000.
- Duplikasi jenis+tier ditolak dengan pesan yang jelas.
- Tambah item galeri `Tampahan Getuk Komplit` + foto — berhasil.
- Tambah FAQ `Berapa minimal pesanan snack box?` — berhasil.
- Toggle kategori Parcel musiman → biasa → musiman — berhasil.
- Halaman audit menampilkan log `Gallery`, `Faq`, `Category`.
- Settings kontak: telepon diubah → footer publik berubah; dikembalikan.
- `/api/cron/retention` tanpa secret → 401.

---

## 7. M4 — Launch & Hardening

### 7.1 Keamanan & Kualitas

- [x] **M4-01** Audit dependensi (`pnpm audit`) dan perbaiki temuan kritis. - Override zod 4.6.7; audit produksi bersih.
- [x] **M4-02** Pasang security headers dan CSP. - CSP + nosniff + frame/referrer/permissions; nonce belum.
- [~] **M4-03** Review auth, session, rate limit, dan hak akses. - Session aktif dicek DB; uji staging belum.
- [~] **M4-04** Uji upload berbahaya, XSS, CSRF, dan injeksi. - Validasi + escape ada; uji serangan otomatis belum.
- [~] **M4-05** Audit aksesibilitas keyboard + pembaca layar. - Label/fokus/keyboard dicek; pembaca layar penuh belum.
- [ ] **M4-06** Audit performa Lighthouse mobile dan Core Web Vitals.
- [~] **M4-07** Uji 360/768/1280 px dan perangkat fisik. - Tidak ada overflow horizontal di halaman utama/admin; perangkat fisik belum.
- [ ] **M4-08** Review konten, klaim, dan dokumen legal.
- [ ] **M4-09** Uji Rich Results dan indexing.
- [ ] **M4-10** UAT bersama pemilik dan 2–3 staf.

### 7.2 Peluncuran

- [ ] **M4-11** Pelatihan admin + serahkan panduan.
- [ ] **M4-12** Konfigurasi domain, DNS, HTTPS, dan email.
- [ ] **M4-13** Siapkan environment production dan migrasi.
- [ ] **M4-14** Jalankan smoke test production.
- [ ] **M4-15** Uji backup dan restore.
- [ ] **M4-16** Aktifkan monitoring uptime dan error tracking.
- [ ] **M4-17** Perbarui tautan di GBP, Instagram, TikTok, Linktree, Bela Pengadaan.
- [ ] **M4-18** Go-live dan pantau 30 hari pertama.
- [ ] **M4-19** Review metrik awal dan susun perbaikan.

**Gate M4:** Checklist launch selesai · pemilik menyetujui · backup teruji · monitoring aktif.

---

## 8. Acceptance Matrix per FR

| FR | Fitur | Plan | Status | Bukti |
| :--- | :--- | :--- | :--- | :--- |
| FR-01 | Katalog & filter | 01 | Not started | — |
| FR-02 | Simulator paket | 02 | Not started | — |
| FR-03 | Rekap WhatsApp | 03 | Not started | — |
| FR-04 | Rute GrabFood | 04 | Not started | — |
| FR-05 | Galeri acara | 05 | Not started | — |
| FR-06 | Instansi & RFQ | 06 | Not started | — |
| FR-07 | Operasional & lokasi | 07 | Not started | — |
| FR-08 | CMS admin | 08 | Not started | — |
| FR-09 | Inbox & log | 09 | Not started | — |
| FR-10 | Pengaturan situs | 10 | Not started | — |
| FR-11 | Privasi & consent | 11 | Not started | — |
| FR-12 | Kalender kapasitas | 12 | Not started | — |
| FR-13 | Daftar harga PDF | 13 | Not started | — |
| FR-14 | SEO & structured data | 14 | Not started | — |
| FR-15 | FAQ publik | 15 | Not started | — |
| FR-16 | Login Google & akun pelanggan | 17 | Not started | — |

Isi kolom bukti dengan tautan PR, screenshot, laporan Lighthouse, atau hasil test.

## 9. Backlog Pasca-MVP (P2)

- [ ] WhatsApp Cloud API untuk notifikasi otomatis.
- [ ] Pembayaran DP online (Midtrans/Xendit).
- [ ] Halaman detail produk untuk SEO.
- [ ] CMS testimoni.
- [ ] Generator penawaran PDF per RFQ.
- [ ] Dashboard laporan penjualan/inquiry.
- [ ] Multi-outlet.
- [ ] Artikel/blog resep & cerita.
- [ ] Google Business Profile posting terjadwal.
- [ ] Pengumpulan ulasan pelanggan.
- [ ] Akun pelanggan (Fase B plan 17): auto-register Google, consent, `/akun`, riwayat inquiry `userId`.
- [ ] Permintaan hapus akun pelanggan + anonimisasi data.
- [ ] Poin loyalitas dan membership.
- [ ] Integrasi kurir otomatis.
- [ ] Multi-bahasa.

## 10. Decision Log

| Tanggal | Keputusan | Sumber |
| :--- | :--- | :--- |
| 2026-12-03 | Tanpa checkout/payment gateway di MVP | PRD §4, ADR-010 |
| 2026-12-03 | Simulator berbasis tier + preferensi | PRD §2.5, plan 02 |
| 2026-12-03 | Kapasitas dihitung dari inquiry aktif | `backend.md`, plan 12 |
| 2026-12-03 | B2G naik ke P0 | PRD §0 |
| 2026-12-03 | Harga publik kisaran; harga pasti di PDF bertanggal | PRD §2.5 |
| 2026-12-03 | Upload maksimal 4 MB dengan kompresi klien | `backend.md` §13 |
| 2026-12-03 | Semua form wajib consent | PRD FR-11, plan 11 |
| 2026-12-03 | Login Google untuk admin + pelanggan; pelanggan auto-register, admin harus terdaftar | Plan 17, keputusan pemilik |

## 11. Definition of Done Global

- [ ] Kriteria penerimaan plan terkait terpenuhi.
- [ ] Lint, typecheck, unit, dan E2E lulus.
- [ ] Tampilan diuji di 360/768/1280 px.
- [ ] Aksesibilitas dasar lulus.
- [ ] Loading/error/empty state tersedia.
- [ ] Cache tag dan revalidasi benar.
- [ ] Tidak ada data bisnis karangan.
- [ ] Dokumentasi/plan diperbarui.
- [ ] PR direview dan di-merge ke branch, bukan `main` langsung.
