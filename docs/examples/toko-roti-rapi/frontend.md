# Frontend Guide — Toko Roti Rapi

Panduan implementasi antarmuka dengan Next.js 16 App Router, React 19, Tailwind CSS 4, dan shadcn/ui. Dokumen ini melengkapi `design.md` dan `architecture.md`.

## 1. Prinsip

1. **Server Component sebagai default.** Kirim JavaScript ke klien hanya untuk interaksi.
2. **Mobile-first.** Rancang pada 360 px, lalu perluas.
3. **Progressive enhancement.** Form tetap dapat dikirim tanpa JavaScript bila memungkinkan.
4. **Data dekat dengan sumbernya.** Query di server, bukan `useEffect` + fetch.
5. **Satu sumber kebenaran.** Harga, jam buka, dan tautan berasal dari database/settings.
6. **Aksesibel sejak awal.** Bukan pekerjaan akhir.
7. **Cepat di 4G.** Budget performa diuji, bukan diasumsikan.

## 2. Stack Frontend

| Kebutuhan | Pilihan |
| :--- | :--- |
| Framework | Next.js 16 App Router |
| Bahasa | TypeScript strict |
| Styling | Tailwind CSS 4 + token di `globals.css` |
| Komponen | shadcn/ui (Radix) + Lucide |
| Variasi kelas | `class-variance-authority` + `cn` |
| Form | React Hook Form + Zod; `useActionState` untuk form sederhana |
| Tanggal | `date-fns` dengan locale `id` |
| Notifikasi | `sonner` |
| Testing | Vitest + Testing Library + Playwright |

## 3. Struktur Folder

```text
app/
  (public)/
    layout.tsx
    page.tsx
    katalog/page.tsx
    pesan-paket/page.tsx
    galeri-acara/page.tsx
    instansi/page.tsx
    tentang/page.tsx
    faq/page.tsx
    kebijakan-privasi/page.tsx
  (admin)/
    admin/
      layout.tsx
      page.tsx
      produk/page.tsx
      produk/[id]/page.tsx
      paket/page.tsx
      galeri/page.tsx
      inbox/page.tsx
      inbox/[id]/page.tsx
      kalender/page.tsx
      pengaturan/page.tsx
  api/
    auth/[...nextauth]/route.ts
    health/route.ts
    price-list/[id]/route.ts
    cron/retention/route.ts
  layout.tsx
  globals.css
  sitemap.ts
  robots.ts
  not-found.tsx
  error.tsx

components/
  ui/                 # primitif shadcn
  layout/             # header, footer, mobile-nav, skip-link
  marketing/          # hero, trust-bar, b2g-band, testimonial
  catalog/            # product-card, category-chips, search-input
  simulator/          # stepper, tier-card, summary, date-field
  gallery/            # gallery-grid, lightbox
  rfq/                # rfq-form, legal-block
  admin/              # data-table, product-form, status-badge
  seo/                # json-ld

lib/
  db.ts
  auth.ts
  queries/
    products.ts
    galleries.ts
    packages.ts
    settings.ts
    availability.ts
    faqs.ts
  actions/
    inquiries.ts
    rfq.ts
    admin-products.ts
    admin-galleries.ts
    admin-settings.ts
    admin-inquiries.ts
    auth.ts
  validations/
    inquiry.ts
    rfq.ts
    product.ts
    settings.ts
  pricing.ts
  whatsapp.ts
  format.ts
  dates.ts
  rate-limit.ts
  storage.ts
  seo.ts
  utils.ts
```

## 4. Routing & Rendering

| Route | Komponen | Data | Catatan |
| :--- | :--- | :--- | :--- |
| `/` | Server | `getHomeData()` | ISR + tag `home` |
| `/katalog` | Server | `getProducts(filters)` | `searchParams` di-`await` |
| `/pesan-paket` | Server shell + Client form | `getPackages()`, `getCalendar()` | Ketersediaan dicek saat submit |
| `/galeri-acara` | Server | `getGalleries(category)` | Filter via query param |
| `/instansi` | Server | `getSettings()`, `getActivePriceList()` | Konten formal |
| `/faq` | Server | `getFaqs()` | Akordeon client |
| `/admin/*` | Server + Client island | Query per halaman | Wajib session |
| `/api/price-list/[id]` | Route handler | `PriceList` | Stream PDF |

**Aturan navigasi**

- Gunakan `next/link` untuk navigasi internal.
- Gunakan `<a>` biasa untuk tautan keluar (WhatsApp, GrabFood, Maps) dengan `rel="noopener noreferrer"`.
- Jangan memakai `router.push` untuk hal yang bisa menjadi tautan.
- Setiap halaman punya `loading.tsx` bila data dapat lambat; skeleton mengikuti layout akhir.

## 5. Batas Server/Client

**Server Component**

- Mengambil data, memformat tanggal/uang, menentukan metadata.
- Tidak boleh mengimpor `useState`, event handler, atau library browser.
- Jangan meneruskan objek Prisma mentah ke client; petakan ke DTO serializable.

**Client Component**

- Form interaktif, lightbox, akordeon, timer jam buka, filter yang mengubah URL.
- Tandai dengan `"use client"` di file terkecil yang membutuhkan.
- Jangan menaruh seluruh halaman sebagai client hanya karena satu tombol.

**DTO contoh**

```ts
export type ProductCardDTO = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  priceMin: number;
  priceMax: number | null;
  unit: string;
  status: "ready" | "po" | "sold_out";
  image: { url: string; alt: string } | null;
};
```

## 6. Data Access & Cache

Semua query di `lib/queries`, tidak langsung di komponen.

```ts
import { cacheTag } from "next/cache";

export async function getProducts() {
  "use cache";
  cacheTag("products");
  return db.product.findMany({ /* ... */ });
}
```

- Gunakan `use cache` + `cacheTag` pada Next.js 16. Fitur ini memerlukan konfigurasi Cache Components; aktifkan sesuai dokumentasi rilis. Jika tim memilih `unstable_cache`, gunakan satu pola saja dan jangan mencampurnya.
- Invalidasi dari server action: `revalidateTag("products")`.
- Tag yang dipakai: `products`, `categories`, `packages`, `calendar`, `galleries`, `faqs`, `settings`, `price-lists`, `home`.
- Jangan cache data admin atau data per pengguna.
- `searchParams` dan `params` adalah Promise di Next.js modern: `const { kategori } = await searchParams;`.

## 7. Form & Mutasi

**Form sederhana (RFQ, admin):**

```tsx
"use client";
const [state, formAction, pending] = useActionState(createRfq, initialState);
```

- Server action memvalidasi ulang dengan Zod; jangan percaya validasi klien.
- Kembalikan `{ ok, fieldErrors, message }`; jangan melempar error mentah ke UI.
- Gunakan `useFormStatus` untuk tombol submit di dalam `<form>`.
- Setelah sukses, tampilkan halaman/panel sukses; jangan reset diam-diam.

**Form kompleks (simulator):**

- React Hook Form + `zodResolver`.
- Validasi klien untuk UX; validasi server untuk kebenaran.
- Tampilkan ringkasan error di atas form dan fokus ke field pertama.
- Jangan mematikan tombol submit tanpa alasan; tampilkan status pending.

**Aturan umum**

- Semua input punya `name`, `id`, dan label.
- Nomor telepon: normalisasi ke `62…` sebelum dikirim.
- Jangan menyimpan data sensitif di `localStorage`.
- Cegah double submit dengan `clientToken` (UUID) dan state pending.

## 8. Simulator Paket

**Model state**

```ts
type SimulatorState = {
  type: "snack_box" | "nasi_box";
  tierId: number | null;
  preference: "manis" | "gurih" | "seimbang";
  drink: boolean;
  quantity: number;
  eventDate: string | null; // YYYY-MM-DD
  eventTime: string | null; // HH:mm
  method: "pickup" | "delivery";
  address: string;
  name: string;
  phone: string;
  notes: string;
  consent: boolean;
};
```

**Sumber harga**

- `getPackages()` mengirim tier aktif + `basePrice`, `includesPackaging`, `includesDrink`, `minOrder`, `leadTimeDays`.
- `estimatePackage()` adalah fungsi murni di `lib/pricing.ts`, dipakai klien dan server.
- Semua perhitungan integer rupiah; jangan memakai `toFixed` untuk aritmetika.

**Validasi berlapis**

| Lapisan | Tugas |
| :--- | :--- |
| Klien | Format, field wajib, estimasi instan, pesan ramah |
| Server action | Ulangi semua validasi, cek tier aktif, hitung ulang total |
| Database | Constraint unik kode, foreign key, tipe data |

**Aturan tanggal**

- Tanggal minimum = hari ini + `leadTimeDays`.
- Tolak tanggal yang `isClosed`.
- Tolak jika `quantity < minOrder`.
- Tolak jika melewati `cutOffAt`.
- Tampilkan sisa kapasitas bila tersedia; jika penuh, tawarkan WhatsApp.

**URL state**

- Simpan pilihan non-sensitif di query param agar bisa dibagikan:
  `?tipe=snack_box&tier=3&qty=100&tanggal=2026-12-20&metode=antar`
- Gunakan `router.replace(..., { scroll: false })` dengan debounce 300 ms.
- Jangan menaruh nama, telepon, atau alamat di URL.
- Bungkus komponen yang memakai `useSearchParams` dengan `<Suspense>`.

**Aksesibilitas**

- Stepper memakai tombol, bukan `<div onClick>`.
- Ringkasan harga memakai `aria-live="polite"` agar perubahan terbaca.
- Error field terhubung via `aria-describedby`.
- Sticky CTA tidak menutupi konten; tambahkan padding bawah.

## 9. WhatsApp Handoff

1. Server action menyimpan inquiry dan mengembalikan `waUrl`.
2. Klien membuka `waUrl` dengan `window.location.assign(waUrl)`.
3. Jika popup/direct navigation gagal, tampilkan tombol "Buka WhatsApp" dan "Salin pesan".
4. Jangan membuka WhatsApp sebelum server mengonfirmasi penyimpanan.

```ts
// lib/whatsapp.ts
export function normalizePhone(input: string): string; // 62…
export function buildInquiryMessage(input: InquiryMessageInput): string;
export function buildWaUrl(phone: string, message: string): string;
```

- Pesan maksimal praktis ±1.500 karakter; jika lebih, kirim ringkasan + kode inquiry.
- Jangan menyertakan data yang tidak perlu.
- Uji encoding karakter `&`, `#`, dan baris baru.

## 10. Styling

- Token warna/font di `app/globals.css` memakai `@theme` (Tailwind 4).
- Gunakan `cn()` untuk menggabungkan kelas kondisional.
- Gunakan `cva` untuk varian komponen (button, badge).
- Jangan menulis hex, `px` acak, atau `style={{}}` kecuali untuk nilai dinamis (mis. lebar progress).
- Jangan memakai `!important`.
- Dark mode tidak termasuk MVP; jangan menambahkan token dark yang tidak diuji.
- Gunakan container dan spacing konsisten dari `design.md`.

## 11. Gambar & Font

**Gambar**

- `next/image` untuk semua foto; `width`/`height` atau `fill` dengan rasio tetap.
- `sizes` wajib untuk gambar responsif: `(max-width: 768px) 100vw, 33vw`.
- `priority` hanya untuk hero di atas fold; sisanya lazy.
- `alt` berasal dari CMS; wajib diisi sebelum publikasi.
- Format WebP/AVIF; ukuran target <200 KB per gambar katalog.
- Upload admin: kompresi di browser (maks 1600 px, target <2 MB) sebelum dikirim; server memproses ulang dengan `sharp`.
- Jangan memakai gambar sebagai teks harga atau tombol.

**Font**

- `next/font/google` dengan `display: "swap"`, subset `latin`.
- Dua keluarga: Source Serif 4 (display) dan Plus Jakarta Sans (body).
- Jangan memuat weight yang tidak dipakai.

## 12. SEO

- Gunakan Metadata API per halaman; jangan hardcode `<title>` di layout.
- `buildMetadata()` di `lib/seo.ts` menghasilkan title, description, canonical, Open Graph, dan Twitter card.
- JSON-LD `Bakery`/`LocalBusiness` di layout publik; `FAQPage` di `/faq`; `Product`/`Offer` hanya bila harga valid.
- `sitemap.ts` mencakup halaman publik dan kategori aktif; jangan memasukkan `/admin`.
- `robots.ts` melarang `/admin` dan `/api`.
- URL kanonik: `https://rotirapi.com/...` (konfirmasi domain).
- Jangan menampilkan rating agregat tanpa data yang disetujui.
- Pastikan NAP identik dengan Google Business Profile.

## 13. Loading, Error, Empty

| State | Perilaku |
| :--- | :--- |
| Loading halaman | Skeleton mengikuti layout; tanpa spinner penuh layar |
| Loading form | Tombol disabled + label "Mengirim…" |
| Error validasi | Pesan per field + ringkasan |
| Error server | Pesan umum + tombol coba lagi/WhatsApp |
| Empty katalog | Saran hapus filter + tautan WA |
| Empty galeri | Ilustrasi ringan + CTA |
| 404 | Tautan ke beranda/katalog |
| 500 | `error.tsx` dengan tombol muat ulang |

Jangan menampilkan stack trace, nama tabel, atau pesan database ke pengguna.

## 14. Aksesibilitas

- Satu `<h1>` per halaman; heading berurutan.
- Skip link di awal layout.
- Fokus terlihat; jangan `outline: none` tanpa pengganti.
- Semua tombol ikon punya `aria-label`.
- Form: `<label htmlFor>`, `aria-invalid`, `aria-describedby`.
- Dialog: fokus terperangkap, `Esc`, kembalikan fokus.
- Gambar dekoratif `alt=""`; gambar produk `alt` deskriptif.
- Status buka/tutup disampaikan dengan teks.
- Uji keyboard: Tab, Shift+Tab, Enter, Space, Esc.
- Uji zoom 200% dan mode kontras tinggi.

## 15. Performa

**Budget**

| Metrik | Target |
| :--- | :--- |
| LCP (4G) | < 2,5 s |
| INP | < 200 ms |
| CLS | < 0,1 |
| JS awal | < 150 KB gzip |
| Gambar katalog | < 200 KB |
| Font | 2 file WOFF2 |

**Teknik**

- Server Component untuk mengurangi JS.
- `next/image` + `sizes` + WebP.
- Lazy-load peta (gambar statis + tautan).
- Dynamic import untuk lightbox dan editor admin.
- Hindari library tanggal besar; `date-fns` per fungsi.
- Jangan memuat analytics berat; Vercel Analytics sudah cukup.
- Uji dengan Lighthouse mobile dan throttling 4G sebelum rilis.

## 16. Analytics

Event yang dicatat (tanpa PII):

- `view_catalog`, `filter_category`, `search_product`
- `click_grabfood`, `click_whatsapp`, `click_maps`
- `start_simulator`, `submit_inquiry`, `submit_inquiry_failed`
- `submit_rfq`, `download_price_list`
- `view_instansi`

Gunakan `track()` dari Vercel Analytics atau wrapper `lib/analytics.ts`. Jangan mengirim nama, telepon, alamat, atau isi pesan.

## 17. Testing

- **Unit:** `pricing.ts`, `whatsapp.ts`, `format.ts`, `dates.ts`, skema Zod.
- **Komponen:** ProductCard, Simulator summary, RFQ form errors, FAQ accordion.
- **E2E:**
  1. Beranda → katalog → filter → klik GrabFood.
  2. Simulator → isi → submit → inquiry tersimpan + URL WA terbentuk.
  3. Tanggal penuh/di luar H- → pesan error, tidak ada inquiry.
  4. RFQ → sukses → muncul di inbox admin.
  5. Admin ubah harga → halaman publik menampilkan harga baru.
- Jalankan `pnpm test` dan `pnpm test:e2e` sebelum PR.

## 18. Konvensi

- Nama file `kebab-case`; komponen diekspor `PascalCase`.
- Halaman/layout memakai default export (wajib Next.js); lainnya named export.
- Impor absolut dengan alias `@/`.
- Urutan impor: React/Next → pihak ketiga → `@/` → relatif → tipe.
- Tidak ada `console.log` di production; gunakan logger server.
- Komentar menjelaskan **mengapa**, bukan mengulang kode.
- Jangan membuat abstraksi sebelum ada dua pemakai.
- TODO harus menyertakan alasan atau tiket.

## 19. Definition of Done Frontend

- Halaman tampil benar di 360, 768, 1280 px.
- Keyboard dan pembaca layar dasar lulus.
- Loading/error/empty state ada.
- Metadata dan canonical benar.
- Tidak ada layout shift saat gambar dimuat.
- Lighthouse mobile ≥90 untuk Performance, Accessibility, Best Practices, SEO (target; periksa manual bila lingkungan tidak stabil).
- Tidak ada `any`, `console.log`, atau hex arbitrer.
- Test terkait lulus.
