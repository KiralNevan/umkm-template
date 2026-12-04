# Rencana Implementasi — Toko Roti Rapi

Folder ini berisi rencana per fitur. Setiap plan mengikuti struktur yang sama: tujuan, lingkup, kriteria penerimaan, aturan bisnis, pekerjaan, pengujian, risiko, dan definition of done.

**Tracker eksekusi:** [`../docs/examples/toko-roti-rapi/TODO.md`](../docs/examples/toko-roti-rapi/TODO.md) — daftar task yang dicentang, blocker bisnis, dan acceptance matrix.

## Cara Memakai

1. Baca `docs/examples/toko-roti-rapi/prd_website_toko_roti_rapi.md`, `docs/examples/toko-roti-rapi/architecture.md`, dan dokumen terkait sebelum mulai.
2. Kerjakan plan sesuai urutan milestone dan dependensi.
3. Centang tugas di plan saat selesai; perbarui status di tabel indeks.
4. Jika ada keputusan baru, catat di plan dan dokumen sumber.
5. Jangan menandai selesai tanpa bukti pengujian.

**Legenda status:** `Not started` · `In progress` · `Blocked` · `Done`

## Milestone

| Milestone | Fokus | Plan terkait |
| :--- | :--- | :--- |
| **M0 — Foundation** | Repo, auth, database, design shell, CI | 00 |
| **M1 — Public Content** | Katalog, galeri, operasional, FAQ, SEO, beranda | 01, 04, 05, 07, 14, 15, 16 |
| **M2 — Conversion** | Simulator, rekap WA, kalender, instansi/RFQ, PDF | 02, 03, 06, 12, 13 |
| **M3 — Admin** | CMS, inbox, settings, privasi, login Google admin | 08, 09, 10, 11, 17 |
| **M4 — Launch** | Hardening, performa, UAT, pelatihan | Semua |

> Urutan build disarankan: 00 → 08 → 10 → 01 → 05 → 15 → 07 → 04 → 02 → 12 → 03 → 09 → 13 → 06 → 11 → 14 → 16 → 17.

## Indeks Fitur

| # | Plan | FR | Prioritas | Depends on |
| :--- | :--- | :--- | :---: | :--- |
| 00 | [Foundation & Scaffold](00-foundation.md) | — | P0 | — |
| 01 | [Katalog Produk](01-katalog-produk.md) | FR-01 | P0 | 00, 08 |
| 02 | [Simulator Paket](02-simulator-paket.md) | FR-02 | P0 | 00, 08, 12 |
| 03 | [Rekap WhatsApp](03-rekap-whatsapp.md) | FR-03 | P0 | 02 |
| 04 | [Rute GrabFood](04-rute-grabfood.md) | FR-04 | P0 | 00, 10 |
| 05 | [Galeri Acara](05-galeri-acara.md) | FR-05 | P0 | 00, 08 |
| 06 | [Halaman Instansi & RFQ](06-halaman-instansi-rfq.md) | FR-06 | P0 | 00, 09, 10 |
| 07 | [Operasional & Lokasi](07-operasional-lokasi.md) | FR-07 | P0 | 00, 10 |
| 08 | [CMS Admin](08-cms-admin.md) | FR-08 | P0 | 00 |
| 09 | [Inbox & Log Inquiry](09-inbox-inquiry.md) | FR-09 | P0 | 03, 06 |
| 10 | [Pengaturan Situs](10-pengaturan-situs.md) | FR-10 | P1 | 00 |
| 11 | [Privasi & Consent](11-privasi-consent.md) | FR-11 | P0 | 00 |
| 12 | [Kalender Kapasitas](12-kalender-kapasitas.md) | FR-12 | P0 | 08 |
| 13 | [Daftar Harga PDF](13-daftar-harga-pdf.md) | FR-13 | P1 | 08, 10 |
| 14 | [SEO & Structured Data](14-seo-structured-data.md) | FR-14 | P1 | 01, 05, 06, 15 |
| 15 | [FAQ Publik](15-faq-publik.md) | FR-15 | P1 | 00, 08 |
| 16 | [Beranda & Tentang](16-beranda-tentang.md) | — | P0 | 01, 05, 07, 10, 14 |
| 17 | [Login Google & Akun Pelanggan](17-login-google-dan-akun-pelanggan.md) | FR-16 | P1 / P2 | 00, 08, 11 |

## Graf Dependensi

```mermaid
flowchart TD
  F[00 Foundation] --> CMS[08 CMS Admin]
  F --> SET[10 Pengaturan]
  F --> PRIV[11 Privasi]
  F --> AUTH[17 Login Google]
  CMS --> AUTH
  PRIV --> AUTH
  CMS --> CAT[01 Katalog]
  CMS --> GAL[05 Galeri]
  CMS --> FAQ[15 FAQ]
  CMS --> CAL[12 Kalender]
  SET --> OPS[07 Operasional]
  SET --> GRAB[04 GrabFood]
  CAL --> SIM[02 Simulator]
  CAT --> SIM
  SIM --> WA[03 Rekap WA]
  WA --> INBOX[09 Inbox]
  SET --> INST[06 Instansi & RFQ]
  INBOX --> INST
  CMS --> PDF[13 PDF Harga]
  SET --> PDF
  CAT --> SEO[14 SEO]
  GAL --> SEO
  INST --> SEO
  FAQ --> SEO
  CAT --> HOME[16 Beranda & Tentang]
  GAL --> HOME
  OPS --> HOME
  SEO --> HOME
```

## Template Plan

```markdown
# Plan NN — Nama Fitur

FR: ...
Prioritas: ...
Status: ...
Depends on: ...

## 1. Tujuan
## 2. Lingkup
## 3. Kriteria Penerimaan
## 4. Aturan Bisnis
## 5. Data & API
## 6. UI
## 7. Pekerjaan
## 8. Pengujian
## 9. Risiko & Pertanyaan
## 10. Definition of Done
```

## Prasyarat Bisnis

Sebelum plan 02, 06, 12, dan 13 dieksekusi, pemilik usaha harus mengonfirmasi:

- MOQ dan H- per jenis paket.
- Kapasitas maksimum per tanggal.
- Harga tier final, termasuk dus dan air.
- Status pajak per produk.
- Jam buka final.
- Nomor WhatsApp dan PIC instansi.

Jika belum ada, gunakan nilai placeholder bertanda `TODO_CONFIRM` dan jangan publikasikan ke production.
