# Plan 17 — Login Google & Akun Pelanggan

**FR:** FR-16 (baru — perlu ditambahkan ke PRD)
**Prioritas:** P1 (admin) · P2 (pelanggan)
**Status:** Not started — draf, menunggu persetujuan pemilik
**Depends on:** 00 Foundation, 08 CMS Admin, 11 Privasi & Consent
**Terkait:** B-08 (domain & email resmi), temuan guard `requireAdminSession`

## 1. Tujuan

- **Admin** dapat masuk ke panel dengan akun Google, sehingga tidak perlu berbagi atau menyimpan password lemah. Login email/password tetap tersedia sebagai cadangan.
- **Pelanggan** dapat membuat akun dengan Google sekali klik untuk melihat riwayat permintaan yang pernah mereka kirim dan menyimpan data kontak. Akun dibuat otomatis saat login pertama, tanpa formulir pendaftaran.
- Akun pelanggan **bukan** akun belanja: tetap tanpa keranjang, checkout, poin, atau riwayat pesanan. Nilainya adalah riwayat inquiry dan kontinuitas komunikasi.

## 2. Lingkup

### 2.1 Fase A — Google untuk admin (P1)

- Provider Google sebagai metode login tambahan di Auth.js; tombol di `/admin/login`.
- Hanya email yang **sudah ada** di tabel `User` dengan role `OWNER`/`ADMIN` dan `isActive=true` yang boleh masuk.
- Login email/password tetap berfungsi (fallback bila Google bermasalah atau staf belum punya akun Google).
- Tautkan akun Google ke user admin lama saat email terverifikasi sama; simpan `googleSub` agar identitas stabil bila email Google berubah.
- Audit login admin (sukses/gagal) tanpa menyimpan kredensial.
- Perbaikan guard role: user `CUSTOMER` tidak boleh menyentuh `/admin` maupun server action-nya.

### 2.2 Fase B — Akun pelanggan (P2)

- Role `CUSTOMER` dan pembuatan akun otomatis saat login Google pertama dengan email terverifikasi.
- Halaman `/masuk`, `/akun`, dan `/akun/persetujuan`.
- Riwayat inquiry milik sendiri melalui relasi `Inquiry.userId`; bukan pencocokan email.
- Consent pelanggan dicatat (`consentAt`, `consentVersion`) sebelum riwayat ditampilkan.
- Header publik menampilkan status masuk dan tautan ke akun.
- Prosedur permintaan hapus akun dan retensi data (manual, mengikuti plan 11).

### 2.3 Tidak termasuk

- 2FA, magic link, passkey, provider selain Google (Apple/Facebook), dan SSO organisasi.
- Membership, poin loyalitas, voucher, checkout, pembayaran, dan riwayat pesanan.
- Klaim otomatis inquiry lama berdasarkan email.
- Akses Google Calendar/Contacts/Gmail; hanya scope `openid email profile`.
- Manajemen user berbasis UI penuh (undangan admin masih lewat seed/CLI pada fase ini).
- Notifikasi email otomatis untuk perubahan status inquiry.
- Penghapusan akun mandiri (self-service) dan DSAR otomatis; tetap manual di MVP.

## 3. Kriteria Penerimaan

### 3.1 Fase A — Admin

1. `/admin/login` menampilkan tombol "Masuk dengan Google" dan form email/password; keduanya berfungsi.
2. Email Google yang belum terdaftar **tidak pernah** mendapat akses `/admin` dan tidak pernah dibuat sebagai `ADMIN`/`OWNER`.
3. Email terdaftar dengan role `OWNER`/`ADMIN` dan aktif dapat masuk; session memuat `id` dan `role` yang benar.
4. User dengan `isActive=false` ditolak pada semua metode login.
5. Profil Google dengan `email_verified=false` ditolak.
6. Login Google pertama untuk admin lama menyimpan `googleSub` dan **tidak** membuat baris `User` duplikat.
7. Layout `/admin` dan setiap server action memakai guard yang memeriksa role, bukan hanya keberadaan session.
8. Session tetap 8 jam; logout manual menghapus cookie.
9. Percobaan login admin tercatat di audit/log aplikasi (email, hasil, waktu; tanpa password/token).

### 3.2 Fase B — Pelanggan

1. Login Google pertama dengan email terverifikasi membuat tepat satu user `CUSTOMER` aktif.
2. Login berikutnya tidak membuat duplikat (idempotent berdasarkan `googleSub`, lalu email).
3. Setelah login, pelanggan diarahkan ke `/akun`; bila consent belum ada, ke `/akun/persetujuan` lebih dulu.
4. `/akun` hanya menampilkan inquiry dengan `userId` miliknya; tidak ada kebocoran antar pelanggan (uji IDOR).
5. Pelanggan yang membuka `/admin` atau memanggil server action admin ditolak (redirect/403), bukan sekadar disembunyikan di UI.
6. Menonaktifkan user langsung berlaku pada request berikutnya, termasuk session yang masih hidup.
7. Permintaan hapus akun tersedia dari `/akun` dan prosedurnya terdokumentasi; data PII dihapus/dianonimkan.
8. Tidak ada access token, refresh token, atau data Google lain di database selain `googleSub`, `name`, `email`, dan `image` (opsional).
9. Header publik menampilkan "Masuk" saat belum login dan nama/tautan akun saat sudah login; logout berfungsi.
10. Pesan error berbahasa Indonesia, dapat dibaca pembaca layar, dan tidak membocorkan status pendaftaran email.

### 3.3 Keamanan (berlaku kedua fase)

- Role selalu diambil dari database saat otorisasi; tidak pernah dari input klien atau `user` bawaan OAuth.
- `redirectTo`/`callbackUrl` hanya menerima path internal; tolak URL absolut dan protocol-relative.
- Perubahan role dan penghapusan akun hanya oleh `OWNER` dan tercatat di audit log.
- Rate limit login email/password tetap 5 percobaan/15 menit per IP+email.
- Cookie session `HttpOnly`, `Secure` di production, `SameSite=Lax`; tidak ada token di `localStorage`.
- Tidak ada account enumeration dari halaman publik.

## 4. Aturan Bisnis

**Keputusan pemilik (3 Desember 2026)**

| Keputusan | Nilai |
| :--- | :--- |
| Siapa yang memakai Google | Admin **dan** pelanggan |
| Metode login admin | Google + email/password (credentials tetap) |
| Metode login pelanggan | Google saja |
| Pembatasan admin | Harus sudah terdaftar di database; tidak ada pendaftaran admin mandiri |
| Pembatasan pelanggan | Email Google terverifikasi; akun dibuat otomatis sebagai `CUSTOMER` |

| Aturan | Perilaku |
| :--- | :--- |
| Role hasil auto-register | Selalu `CUSTOMER`; default kolom `User.role` diubah ke `CUSTOMER` agar tidak ada jalur tidak sengaja menjadi admin |
| Undangan admin | `OWNER` membuat baris `User` (email, role, password opsional) lewat seed/CLI; UI menyusul di plan 08 |
| Pencocokan identitas | `googleSub` lebih dulu, lalu email terverifikasi; bila `googleSub` berbeda dengan yang tersimpan, tolak (jangan timpa) |
| Email | Disimpan lowercase dan trim; unik |
| Password | `passwordHash` nullable; user tanpa password tidak bisa login credentials |
| Nonaktif | `isActive=false` menolak semua provider; dicek saat login dan di guard |
| Sesi | JWT 8 jam untuk semua peran (sementara — lihat pertanyaan) |
| Consent pelanggan | Wajib sebelum riwayat ditampilkan; simpan `consentAt` + `consentVersion` |
| Consent admin | Tidak memakai alur consent pelanggan; dasar pemrosesan adalah hubungan kerja |
| Data minimal | Nama, email, `googleSub`, foto opsional; tanpa token OAuth |
| Riwayat inquiry | Hanya inquiry dengan `userId` terisi; inquiry tamu tidak diklaim otomatis |
| Retensi | Mengikuti plan 11; angka final `TODO_CONFIRM`, jangan dikarang |
| Hapus akun | Diajukan dari `/akun`, dieksekusi manual oleh `OWNER`; inquiry dianonimkan, bukan dihapus paksa |
| Audit | Login admin, tautan Google, perubahan role, nonaktif, dan penghapusan akun |

## 5. Data & API

### 5.1 Perubahan skema

```prisma
enum Role {
  OWNER
  ADMIN
  CUSTOMER
}

model User {
  id             Int       @id @default(autoincrement())
  name           String
  email          String    @unique
  passwordHash   String?
  googleSub      String?   @unique
  image          String?
  emailVerified  DateTime?
  role           Role      @default(CUSTOMER)
  isActive       Boolean   @default(true)
  consentAt      DateTime?
  consentVersion String?
  lastLoginAt    DateTime?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  inquiries Inquiry[]

  @@index([role, isActive])
}

model Inquiry {
  // field lama tetap
  userId Int?
  user   User? @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([userId, createdAt])
}
```

- Migrasi bersifat aditif: tambah nilai enum, longgarkan `passwordHash`, tambah kolom nullable dan relasi. Data admin lama tidak berubah.
- Tidak memakai `Account`/`Session` table karena session JWT dan identitas Google cukup diwakili `googleSub`. Konsekuensi: tidak ada unlink/relink provider; perubahan email Google tetap aman karena `sub` stabil. Bila suatu saat butuh beberapa provider, tambahkan model `Account` dan adapter.
- `User.role` default diubah ke `CUSTOMER`; seed tetap menetapkan `OWNER` secara eksplisit.

### 5.2 Environment & Google Cloud

| Variabel | Wajib | Catatan |
| :--- | :---: | :--- |
| `AUTH_GOOGLE_ID` | Fase A | Client ID OAuth Web |
| `AUTH_GOOGLE_SECRET` | Fase A | Client secret; jangan pernah ke client bundle |
| `AUTH_URL` | Production | Sudah ada; pastikan URL staging/production benar |

- Validasi Zod: kedua variabel harus ada bersamaan; bila kosong, provider Google tidak didaftarkan (aplikasi tetap jalan dengan credentials).
- Redirect URI yang didaftarkan: `http://localhost:3000/api/auth/callback/google`, URL staging, dan `https://<domain>/api/auth/callback/google`.
- OAuth consent screen: tipe External, scope `openid email profile`, halaman privasi dan homepage wajib. Mode Testing membatasi 100 test user — publikasikan sebelum Fase B.
- Scope dasar tidak tergolong sensitif, tetapi jangan mengklaim "terverifikasi Google" sebelum proses branding/verifikasi selesai.

### 5.3 Alur autentikasi

**Admin**

1. `/admin/login` → tombol Google memanggil `signIn("google", { redirectTo: "/admin" })`.
2. Callback memeriksa `email_verified`, mencari user berdasarkan `googleSub`/email, lalu mensyaratkan `isActive` dan role `OWNER`/`ADMIN`.
3. `jwt` menyimpan `id`; `session` mengekspos `role` untuk UI.
4. Layout dan action memakai role dari database, bukan hanya token.
5. Bila session yang masuk adalah `CUSTOMER`, `/admin/login` menampilkan penjelasan "akun ini tidak memiliki akses admin" + tombol keluar; jangan membuat redirect loop.

**Pelanggan**

1. `/masuk` → Google.
2. Bila belum ada user: buat `CUSTOMER` dengan email terverifikasi, simpan `googleSub` dan `emailVerified`, lalu perbarui `lastLoginAt`.
3. Bila sudah ada: perbarui `lastLoginAt`; jika `googleSub` belum ada dan email cocok, tautkan.
4. Bila `consentAt` null → `/akun/persetujuan`.
5. `/akun` membaca `Inquiry` dengan `userId` milik session; tanpa cache.

Karena tidak memakai adapter, `signIn` hanya memvalidasi profil; `jwt` callback (saat `account` ada) melakukan lookup/upsert ke database lalu menyimpan `id` internal dan role ke token. Gunakan `upsert` berdasarkan email dan tangani pelanggaran unique (`P2002`) agar dua login pertama yang bersamaan tidak membuat duplikat.

Catatan: `pages.signIn` global dipindahkan ke `/masuk`. Layout admin tetap mengarahkan ke `/admin/login` secara eksplisit. Error OAuth jatuh ke `/masuk` dengan pesan generik; halaman admin menambahkan tautan ke login admin.

### 5.4 Guard & hak akses

- `lib/auth-guard.ts`:
  - `requireAdminSession()` — session + query `User` (`isActive`, role `OWNER`/`ADMIN`); redirect ke `/admin/login` bila gagal.
  - `requireUserSession()` — session aktif untuk `/akun`, termasuk `CUSTOMER`.
  - `getOptionalSession()` — untuk header publik.
- **Perbaikan wajib:** implementasi saat ini hanya memeriksa `session?.user`, sehingga `CUSTOMER` akan lolos ke `/admin`. Ini blocker Fase B dan harus ditutup lebih dulu.
- Layout `app/(admin)/admin/(dashboard)/layout.tsx` dan seluruh action `produk`/`paket` memakai guard baru; audit semua pemanggilan `auth()` langsung.
- `types/next-auth.d.ts`: role menjadi `OWNER | ADMIN | CUSTOMER`.

### 5.5 Route, action, dan query

| Route/Action | Akses | Fungsi |
| :--- | :--- | :--- |
| `/masuk` | Publik | Login Google pelanggan |
| `/akun` | Session | Profil ringkas + riwayat inquiry |
| `/akun/persetujuan` | Session | Consent akun |
| `/admin/login` | Publik | Google + credentials |
| `/api/auth/[...nextauth]` | Publik | Callback Auth.js |
| `signInWithGoogle` | Publik | Validasi `redirectTo` internal lalu `signIn` |
| `signOutAction` | Session | Logout |
| `acceptAccountConsent` | Session | Simpan `consentAt`/`consentVersion` |
| `requestAccountDeletion` | Session | Kirim permintaan ke admin (email/WA), bukan hapus langsung |
| `createInquiry`/`createRfq` | Publik/session | Isi `userId` bila ada session |

- Query riwayat: `getMyInquiries(userId)` dengan `select` minimal (kode, tipe, status, tanggal acara, createdAt) dan `no-store`.
- Jangan menautkan inquiry lama berdasarkan email; hanya `userId` yang diisi saat pembuatan.

## 6. UI

**Admin login**

- Tombol Google di atas form kredensial, memakai logo "G" resmi sesuai branding Google (bukan ikon Lucide generik), divider "atau email & password".
- Helper: "Khusus staf yang diundang pemilik."
- Banner error `?error=forbidden`: "Akun Google ini tidak memiliki akses admin."

**Sumber komponen**

- Form admin diadaptasi dari [shadcn/ui Login Block `login-03`](https://ui.shadcn.com/blocks/login) (MIT, gratis). Ambil `login-form.tsx` sebagai referensi struktur; jangan memasang route `app/login` bawaan block.
- Remap seluruh token generik block (`bg-primary`, `bg-muted`, `text-muted-foreground`) ke token proyek (`bg-sand`, `bg-surface`, `text-cocoa`, `text-gold-deep`); jangan menambah hex arbitrer.
- Tombol sosial bawaan block hanya placeholder tanpa aksi. Hapus provider yang tidak dipakai dan sambungkan tombol Google ke `signIn("google")`.

**Pelanggan**

- `/masuk`: kartu terpusat, logo, judul "Masuk untuk melihat permintaan Anda", tiga manfaat singkat (riwayat, data kontak, status), tombol Google, catatan privasi, tautan "Lanjut sebagai tamu".
- `/akun`: sapaan, kartu ringkasan, daftar inquiry (kode, jenis, tanggal acara, status, tombol WhatsApp), empty state dengan CTA ke katalog/simulator, tombol keluar dan "Minta hapus akun".
- `/akun/persetujuan`: ringkasan data yang disimpan, tautan kebijakan privasi, checkbox, tombol setuju. Tanpa checkbox tidak bisa lanjut.
- Header publik: "Masuk" atau nama + "Akun"; jangan menambah dropdown kompleks di MVP.
- 360/768/1280 px, target sentuh ≥44 px, fokus terlihat, status tidak hanya dibedakan warna, teks bahasa Indonesia.

## 7. Pekerjaan

### Fase 0 — Prasyarat keamanan (blocker)

- [ ] Perbaiki `requireAdminSession()` agar memeriksa `role` dan `isActive` dari database.
- [ ] Ganti pemakaian `auth()` langsung di layout/action admin dengan guard baru.
- [ ] Tambah test regresi: session `CUSTOMER` ditolak di `/admin` dan di setiap action admin.
- [ ] Catat temuan dan perbaikan di PR terpisah sebelum Fase B.

### Fase A — Google untuk admin

- [ ] Tambah variabel `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` ke `lib/env.ts` dan `.env.example`; validasi pasangan.
- [ ] Daftarkan OAuth client + consent screen untuk local/staging/production.
- [ ] Update skema: `Role.CUSTOMER`, `passwordHash` nullable, `googleSub`, `image`, `emailVerified`, default role `CUSTOMER`; buat migrasi.
- [ ] Tambah provider Google, callback `signIn`/`jwt`/`session`, tautan `googleSub`, dan audit login.
- [ ] Tambah tombol Google di `/admin/login`; tangani akun non-admin dan error OAuth.
- [ ] Adaptasi form login dari shadcn `login-03`: salin `login-form.tsx`, remap token, hapus route `app/login` dan provider yang tidak dipakai, lalu sambungkan tombol Google ke `signIn("google")`.
- [ ] Buat CLI/seed untuk mengundang admin (`email`, `role`, password opsional).
- [ ] Uji login admin Google + credentials di staging dengan akun nyata.
- [ ] Dokumentasikan rollback: kosongkan env Google untuk mematikan provider.

### Fase B — Akun pelanggan

- [ ] Implementasikan auto-provision `CUSTOMER` yang idempotent dan pencatatan consent.
- [ ] Buat `/masuk`, `/akun`, `/akun/persetujuan`, dan status login di header.
- [ ] Tambah `Inquiry.userId`; isi saat inquiry/RFQ dibuat oleh user login.
- [ ] Buat query riwayat dengan pembatasan `userId` dan test IDOR.
- [ ] Buat alur permintaan hapus akun + anonimisasi manual; audit.
- [ ] Perbarui kebijakan privasi (plan 11) untuk Google, data yang disimpan, retensi, dan hak hapus.
- [ ] UAT dengan 5 pelanggan nyata; ukur apakah fitur dipakai.

### Fase C — Dokumen & peluncuran

- [ ] PRD: tambah FR-16, hapus/ubah butir "akun pelanggan" dari daftar di luar lingkup §4, tambah flow pelanggan.
- [ ] `backend.md` §5, `architecture.md` §8, `AGENTS.md` (baris Auth), `plans/README.md`, `TODO.md`.
- [ ] Panduan admin: mengundang/menonaktifkan admin, menangani akun pelanggan, menghapus data.
- [ ] Monitoring: jumlah login sukses/gagal, error callback, akun baru per hari; alert bila error rate naik.

## 8. Pengujian

**Unit**

- Fungsi murni `resolveGoogleIdentity(profile, existingUser)` untuk kasus: user baru, cocok `googleSub`, cocok email, unverified, inactive, `sub` berbeda.
- `canAccessAdmin(role, isActive)` dan sanitasi `redirectTo` (tolak `https://…`, `//…`).

**Integrasi**

- Callback Google disimulasikan (profil palsu, tanpa jaringan): membuat satu `CUSTOMER`, login kedua tidak duplikat.
- Admin lama terhubung ke `googleSub` tanpa baris baru; email unverified/inactive ditolak.
- Tidak ada jalur yang membuat `ADMIN` dari auto-register.
- Credentials tetap berhasil untuk user dengan `passwordHash`; user Google-only ditolak.
- `CUSTOMER` ditolak di `/admin` dan seluruh action.
- Riwayat hanya berisi inquiry `userId` sendiri; inquiry tamu tidak terlihat.
- Consent gate: sebelum setuju, `/akun` mengarah ke `/akun/persetujuan`.

**E2E**

- Jangan memanggil Google asli di CI. Gunakan test provider yang hanya aktif di `NODE_ENV=test`, atau helper yang menandatangani JWT dengan `AUTH_SECRET` test.
- Admin login → dashboard → logout.
- Pelanggan login → consent → riwayat → logout.
- Pelanggan membuka `/admin` → ditolak.
- User dinonaktifkan di tengah session → request berikutnya ditolak.

**Manual & keamanan**

- Login nyata di staging dengan akun admin dan pelanggan; uji consent screen.
- Uji open redirect, session fixation, IDOR, enumerasi email, dan role tampering.
- Uji 360/768/1280 px, keyboard, pembaca layar, dan kontras.

## 9. Risiko & Pertanyaan

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Akun pelanggan memperluas MVP (PRD §4 melarang) | Scope creep, launch tertunda | Kirim Fase A lebih dulu; Fase B P2 dan tidak memblokir go-live |
| Guard hanya cek session | Pelanggan bisa mengakses `/admin` | Fase 0 wajib selesai sebelum Fase B; test regresi |
| Account takeover lewat pencocokan email | Akun admin diambil alih | Wajib `email_verified`; cocokkan `sub`; jangan timpa `sub`; audit; role hanya `OWNER` |
| Google down / akun admin bermasalah | Admin tidak bisa masuk | Credentials fallback tetap aktif |
| Consent screen belum dipublikasikan | Hanya test user yang bisa login | Selesaikan branding, privasi, domain (B-08) sebelum Fase B |
| Sesi JWT 8 jam menyimpan role lama | Demosi/nonaktif terlambat berlaku | Guard query database setiap request; JWT hanya untuk identitas |
| Spam akun pelanggan | Tabel kotor | Tidak ada email keluar; rate limit; pembersihan berkala; pantau pendaftaran |
| Data pribadi / PDP | Risiko kepatuhan | Consent, minimalisasi, retensi, prosedur hapus, review pemilik |
| Domain/email resmi belum ada (B-08) | Consent screen dan redirect production tidak bisa final | Selesaikan B-08 sebelum Fase B |
| Pelanggan mengira bisa checkout/poin | Ekspektasi salah | Copy jelas: akun untuk riwayat permintaan, bukan toko online |
| Tidak ada remote/staging | Callback Google tidak bisa diuji end-to-end | Selesaikan M0-14 sebelum Fase A production |
| CLI shadcn menimpa komponen UI kustom | Button/Input berubah, token dan tampilan rusak | Review diff; salin `login-form.tsx` manual; jangan pakai `--overwrite` |

**Pertanyaan**

1. Manfaat akun pelanggan: cukup riwayat inquiry, atau juga simpan alamat/favorit/notifikasi? (menentukan skema)
2. Berapa lama akun idle sebelum dihapus, dan siapa yang mengeksekusi?
3. Session pelanggan 8 jam atau lebih lama (mis. 30 hari)? Session admin tetap 8 jam.
4. Apakah pelanggan boleh punya password juga? Rekomendasi: tidak, Google saja.
5. Siapa `OWNER` yang boleh mengundang admin? Perlu UI undangan di MVP atau cukup seed/CLI?
6. Apakah foto profil Google ditampilkan di `/akun`?
7. Apakah inquiry lama boleh diklaim pelanggan? Rekomendasi: tidak.
8. Apakah perlu email notifikasi saat status inquiry berubah? (di luar lingkup saat ini)

## 10. Definition of Done

- Fase 0 selesai dan ter-merge: guard role teruji, tidak ada akses `CUSTOMER` ke admin.
- Login Google admin dan credentials lulus di staging; akun non-admin, nonaktif, dan unverified ditolak.
- Pelanggan dapat login, memberi consent, melihat riwayat sendiri, dan mengajukan hapus akun.
- Tidak ada token OAuth di database; audit dan dokumentasi diperbarui.
- PRD, `backend.md`, `architecture.md`, `AGENTS.md`, kebijakan privasi, dan panduan admin konsisten.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, E2E terkait, dan `pnpm build` lulus.
- Tampilan diuji di 360/768/1280 px dan aksesibilitas dasar lulus.
- Pemilik menyetujui copy, consent screen, dan kebijakan retensi.
