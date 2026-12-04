# Deploy dan Instance Baru

Panduan dari clone sampai produksi. Satu instance UMKM = satu deployment + satu database. Template ini **bukan multi-tenant**.

## 1. Prasyarat

- Node.js 24+
- pnpm 12+
- PostgreSQL 16 (Docker lokal atau penyedia terkelola)
- Akun Vercel (untuk produksi)

## 2. Clone dan environment

```bash
git clone <repo-url> nama-instance
cd nama-instance
cp .env.example .env.local
```

Isi `.env.local` minimal:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/umkm_template?schema=public"
DIRECT_URL="postgresql://postgres:postgres@localhost:5433/umkm_template?schema=public"
AUTH_SECRET="<32+ karakter acak>"
AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
SEED_ADMIN_EMAIL="admin@umkm.local"
SEED_ADMIN_PASSWORD="<password kuat>"
```

Buat `AUTH_SECRET`:

```bash
openssl rand -base64 32
```

Windows tanpa OpenSSL:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Jangan commit `.env.local`.

## 3. Database lokal

```bash
docker compose up -d
```

Compose memetakan PostgreSQL ke port **5433** agar tidak bentrok dengan instalasi lokal di 5432. Volume baru bernama project-scoped `db-data` dan tidak memakai `container_name` tetap.

### Catatan volume Docker lama

Template sebelumnya memakai container `rotirapi-db` dan volume bernama `rotirapi-db`. Volume lama itu **tidak dihapus** dan **tidak otomatis dipakai** oleh compose baru. Data lama tidak ikut pindah. Pilih salah satu:

- **Migrasi data:** dump **sebelum** container dihentikan. Jika container lama sudah berhenti, start dulu:

  ```bash
  docker start rotirapi-db
  docker exec rotirapi-db pg_dump -U postgres -d rotirapi -Fc > rotirapi-backup.dump
  ```

  Setelah dump selesai, hentikan container lama agar port 5433 bebas, buat stack baru, lalu restore:

  ```bash
  docker stop rotirapi-db
  docker compose up -d
  docker compose exec -T db pg_restore -U postgres -d umkm_template < rotirapi-backup.dump
  ```

- **Mulai bersih:** hentikan container lama, buat stack baru, lalu jalankan migrasi + seed:

  ```bash
  docker stop rotirapi-db
  docker compose up -d
  pnpm db:deploy
  pnpm db:seed
  ```

Dengan volume baru, PostgreSQL membuat database `umkm_template` saat inisialisasi pertama.

Jangan jalankan `docker compose down -v` atau menghapus volume lama tanpa backup.

Jika memakai volume PostgreSQL lama yang sudah ada, `POSTGRES_DB` hanya berlaku saat volume pertama kali dibuat. Buat database secara manual bila belum ada:

```bash
docker compose exec db psql -U postgres -d postgres -c "CREATE DATABASE umkm_template;"
```

Verifikasi:

```bash
docker compose exec db psql -U postgres -d postgres -c "\l"
```

Jika Anda sengaja ingin memakai database lain, sesuaikan `DATABASE_URL`/`DIRECT_URL`.

## 4. Install, migrasi, dan seed

```bash
pnpm install
pnpm db:deploy
pnpm db:seed
```

- `pnpm db:deploy` menjalankan migrasi yang sudah ada. Untuk pengembangan yang membuat migrasi baru, gunakan `pnpm db:migrate`.
- `pnpm db:seed` membuat admin dari `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` dan settings awal dari `brand.defaults`. Seed **tidak** membuat produk.
- Di production, jalankan seed sekali dengan kredensial produksi. **Jangan menjalankan ulang seed setelah admin mengubah pengaturan**, karena seed meng-upsert settings dan dapat menimpa nilai CMS.

### Merotasi password admin yang sudah ada

Tanpa flag, seed tidak mengubah `passwordHash` admin yang sudah ada. Untuk merotasi password secara sengaja:

```bash
SEED_ADMIN_ROTATE_PASSWORD="true" SEED_ADMIN_PASSWORD="<password baru kuat>" pnpm db:seed
```

Hanya nilai tepat `"true"` yang mengaktifkan rotasi. Flag ini wajib disertai `SEED_ADMIN_PASSWORD` eksplisit yang tidak kosong; tanpa itu seed gagal sebelum menyentuh admin. Seed tetap meng-upsert settings, jadi lakukan di jadwal maintenance dan backup/restore pengaturan CMS bila perlu. Sesi JWT yang sudah aktif tidak otomatis dicabut; rotasi `AUTH_SECRET` jika perlu memaksa semua sesi keluar.

Opsional untuk demo/development:

```bash
pnpm assets:demo   # membuat aset netral di public/brand/
pnpm db:seed:demo  # kategori, produk, paket, galeri, FAQ contoh
```

`db:seed:demo` tidak boleh dijalankan di database produksi yang sudah berisi konten nyata.

## 5. Build lokal

```bash
pnpm build
pnpm start
```

`prebuild` menjalankan `prisma generate`. Buka `http://localhost:3000`; admin di `/admin`.

## 6. Database untuk E2E

Playwright memakai database terpisah dan menolak berjalan jika nama database bukan `umkm_template`, kecuali `E2E_ALLOW_DATABASE=true` diset eksplisit untuk database uji sekali pakai.

```bash
E2E_DATABASE_URL="postgresql://postgres:postgres@localhost:5433/umkm_template?schema=public" \
E2E_ADMIN_EMAIL="admin@umkm.local" \
E2E_ADMIN_PASSWORD="AdminUmkm123!" \
pnpm test:e2e
```

- `E2E_DATABASE_URL` lebih diprioritaskan daripada `DATABASE_URL`; setelah resolver berjalan, `.env.local` tidak bisa menimpa `DATABASE_URL`/`DIRECT_URL` untuk suite.
- Siapkan database uji lebih dulu (migrasi + seed/demo). Test **tidak** menjalankan seed atau migrasi otomatis.
- Jangan arahkan `E2E_DATABASE_URL` ke database produksi. `E2E_ALLOW_DATABASE=true` hanya untuk database sekali pakai.
- `E2E_ADMIN_EMAIL`/`E2E_ADMIN_PASSWORD` harus cocok dengan admin di database uji. Nilai default development: `admin@umkm.local` / `AdminUmkm123!`.

Perintah yang sama berlaku untuk `pnpm test:e2e:core` dan `pnpm test:e2e:price`.

## 7. Deploy ke Vercel + PostgreSQL

1. Siapkan database produksi (Vercel Postgres, Neon, Supabase, atau PostgreSQL terkelola). Gunakan connection string ber-`sslmode=require` bila penyedia mewajibkannya.
2. Import repositori ke Vercel.
3. Set environment variables production:
   - `DATABASE_URL`, `DIRECT_URL`
   - `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_SITE_URL`
   - `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` (hanya saat seed)
   - opsional: `BLOB_READ_WRITE_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`, `CRON_SECRET`
   - opsional: `FEATURE_*` untuk override modul
4. Build command: `pnpm build`. Install command: `pnpm install --frozen-lockfile`.
5. Jalankan migrasi produksi dari mesin lokal/CI dengan connection string produksi:

   ```bash
   DATABASE_URL="postgresql://..." DIRECT_URL="postgresql://..." pnpm db:deploy
   ```

6. Jalankan seed admin sekali. Seed memakai `DIRECT_URL` bila tersedia, lalu `DATABASE_URL`; set keduanya agar konsisten dengan migrasi:

   ```bash
   DATABASE_URL="postgresql://..." DIRECT_URL="postgresql://..." SEED_ADMIN_EMAIL="admin@domain-anda.com" SEED_ADMIN_PASSWORD="<password kuat>" pnpm db:seed
   ```

7. Deploy, lalu login dan ganti password/default settings.
8. Tambahkan domain kustom, lalu perbarui `AUTH_URL` dan `NEXT_PUBLIC_SITE_URL` ke domain final.

### Layanan opsional

| Variabel | Tanpa variabel |
| :--- | :--- |
| `BLOB_READ_WRITE_TOKEN` | Upload disimpan di `public/uploads/` (tidak permanen di serverless) |
| `UPSTASH_REDIS_*` | Rate limit memakai memori per proses |
| `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` | Notifikasi email dilewati |
| `CRON_SECRET` | Endpoint cron retensi tidak dapat dipanggil aman |

`vercel.json` menjadwalkan `/api/cron/retention` setiap hari. Set `CRON_SECRET` dan konfigurasikan header yang sesuai di pemanggil cron.

## 8. Kredensial admin seed

Default development (dari `.env.example`):

- Email: `admin@umkm.local`
- Password: `AdminUmkm123!`

**Ganti sebelum production.** Seed membaca `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD`; password minimal 12 karakter. Jangan memakai kredensial default di domain publik.

## 9. Membuat instance UMKM baru

Checklist:

1. Salin/fork repositori ke repositori instance.
2. Edit `config/brand.ts`: nama, slug, tagline, lokasi, kontak default, tema, flag modul, hero, nilai.
3. Ganti aset di `public/brand/` (logo 512×512, OG 1200×630, hero 1200×1200) atau jalankan `pnpm assets:demo` untuk placeholder.
4. Buat database baru dan isi `.env.local`.
5. `pnpm install && pnpm db:deploy && pnpm db:seed`.
6. Jalankan `pnpm check:brand` untuk memastikan tidak ada identitas instance lama yang tertinggal.
7. Jalankan `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
8. Deploy ke Vercel dengan environment produksi.
9. Login admin, isi kontak/jam/legal final, tambah kategori dan produk asli.
10. Uji 360 px, 768 px, dan 1280 px; periksa keyboard, kontras, dan status buka.

Detail identitas: [`BRANDING.md`](BRANDING.md). Detail modul: [`MODULES.md`](MODULES.md).
