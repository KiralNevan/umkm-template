# Product Requirements Document (PRD): Website Resmi & Katalog Pemesanan Toko Roti Rapi

## 0. Ringkasan Perubahan v1.1

Revisi ini berangkat dari audit kanal digital yang berjalan sekarang (Linktree, Google Sites, Google Drive, GrabFood, Bela Pengadaan) dan verifikasi data publik usaha. Perubahan utama:

| Area | Perubahan | Alasan |
| :--- | :--- | :--- |
| Prioritas B2B/B2G | Halaman `/instansi` dan form RFQ naik dari **P1 → P0** | Kanal pengadaan mencatat **56.643 produk terjual** dan 100 SKU di Bela Pengadaan; ini pilar omzet, bukan pelengkap |
| Simulator paket | Diubah dari pemilihan isian per item menjadi **tier + preferensi + konfirmasi admin** | Deskripsi paket resmi toko berbunyi "isi menu menyesuaikan menu yang ready"; isian tidak boleh dijanjikan secara kaku |
| Taksonomi katalog | Disamakan dengan kosakata toko: **Roti, Basahan, Kletikan, Frozen Food, Snack Box & Nasi Box, Tampahan, Hantaran, Parcel** | Mengikuti menu resmi yang sudah dipakai staf dan pelanggan |
| Aturan operasional | MOQ, H-, cut-off, dan **kapasitas harian** menjadi prasyarat desain sekaligus fitur | Produk segar tanpa pengawet; kapasitas dapur adalah batasan utama, bukan pembayaran |
| Harga | Rentang diperluas, biaya kemasan dan air dipisah, status pajak per produk ditampilkan | Harga aktual bervariasi antar kanal dan sebagian item dikenai PPN/Pajak Daerah |
| Log & inbox | Pencatatan inquiry dan inbox admin naik **P1 → P0** | Satu-satunya instrumentasi funnel; tanpa ini efisiensi admin tidak terukur |
| Privasi | Ditambah consent, kebijakan privasi, dan retensi data | Data nama, nomor WA, dan instansi disimpan sebelum redirect |
| CMS | Lingkup dipersempit ke alur kritis + audit log + kompresi gambar otomatis | Staf toko bukan pengguna teknis; foto besar berisiko merusak performa |
| Operasional | Jam buka jadi satu sumber kebenaran + disclaimer | Sumber publik saling bertentangan (14.30 vs 15.00) |
| SEO | Ditambah structured data, konsistensi NAP, dan peta statis | Harga saat ini berupa gambar sehingga tidak terindeks |

---

## 1. Informasi Dokumen

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | Website Profil, Katalog Digital & Simulasi Pemesanan Toko Roti Rapi |
| **Klien / Subjek UMKM** | [Toko Roti Rapi](https://maps.google.com/maps?cid=14359516041965824929) (CV. Toko Rapi), Jl. Kauman No. 66, Semarang Tengah |
| **Versi Dokumen** | 1.1 (Revisi berbasis audit kanal digital) |
| **Tanggal** | 3 Desember 2026 |
| **Status** | Siap untuk Review & Validasi Pemilik Usaha |
| **Disusun oleh** | Tim proyek |
| **Sumber data** | Wawancara (rencana), [Linktree resmi](https://linktr.ee/rotirapi), [Google Sites menu](https://sites.google.com/view/menurapi/home), [Bela Pengadaan](https://bela.gratisongkir.id/stores/store-634784f15211b), [GrabFood](https://food.grab.com/id/id/restaurant/toko-roti-rapi-kauman-delivery/6-C2XFSE5VNNU2A6), Instagram/TikTok resmi, [Kompas Regional](https://regional.kompas.com/read/2021/09/05/063823578/sambil-gowes-menaker-kunjungi-toko-roti-rapi-di-kauman-semarang?page=all) |

> Catatan: seluruh angka dan tautan pada dokumen ini adalah data publik per tanggal revisi dan **wajib dikonfirmasi ulang** ke pemilik usaha sebelum dipublikasikan di website.

---

## 2. Latar Belakang & Tujuan Bisnis

### 2.1 Profil Usaha

| Aspek | Detail |
| :--- | :--- |
| **Badan usaha** | CV. Toko Rapi, terdaftar sebagai **PKP mikro** di Bela Pengadaan |
| **Nama brand** | Toko Roti Rapi / "Toko Roti dan Toko Kue Rapi", slogan "Cita Rasa Tradisional Sejak 1958" |
| **Alamat** | Jl. Kauman No. 66, Kel. Kauman, Kec. Semarang Tengah, Kota Semarang 50139 |
| **Berdiri** | 1958; dikelola generasi ketiga dengan ±21 pegawai (Kompas, 2021) |
| **Kontak** | (024) 3540560; WhatsApp 0851-0060-4013; rapi_bakery@yahoo.co.id |
| **Kanal penjualan** | Walk-in, GrabFood, WhatsApp, Bela Pengadaan/GratisOngkir, Instagram @tokorotirapi, TikTok @rapibakery |
| **Kategori internal** | Roti, Basahan, Kletikan, Frozen Food, Snack Box, Tampahan, Hantaran, Parcel |
| **Bukti pengadaan** | 56.643 produk terjual, 100 produk, rating 5 dari 66 ulasan (Bela Pengadaan) |
| **Keunggulan** | Usia 67 tahun, jajan pasar tradisional, tanpa pengawet, halal, lokasi kawasan heritage Kauman, dan badan hukum CV |

### 2.2 Kondisi Kanal Digital Saat Ini

Seluruh trafik dari Instagram dan TikTok bermuara pada satu halaman [Linktree](https://linktr.ee/rotirapi) berisi tujuh tautan: WhatsApp, GrabFood, Menu (Google Sites), Contoh Tampahan (Google Drive), Contoh Hantaran (Google Drive), Contoh Parcel Lebaran (Google Drive), dan GratisOngkir.

Temuan audit:

1. **Menu berupa gambar.** Halaman Google Sites memuat delapan kategori harga, tetapi informasinya disajikan sebagai gambar. Harga tidak bisa dicari, disalin, dibacakan pembaca layar, atau diindeks Google. Daftar harga resmi yang ditemukan bertanggal **23/01/2026** dan memuat paket snack box **Rp8.300–Rp19.400** (dengan/tanpa minum).
2. **Portofolio berupa file Drive.** Contoh tampahan, hantaran, dan parsel berupa PDF/Drive, tidak nyaman dibuka di HP dan tidak memiliki metadata.
3. **Tidak ada rekap permintaan.** Semua pesanan custom berakhir di chat manual tanpa format baku, sehingga admin mengulang pertanyaan yang sama.
4. **Tiga daftar harga berbeda kanal.** Harga toko, GrabFood (yang memuat komisi platform), dan Bela Pengadaan (yang memuat status pajak) tidak pernah dijelaskan posisinya satu sama lain.
5. **Kredibilitas B2G tersebar di platform pihak ketiga.** Bukti legalitas dan volume pengadaan hanya terlihat jika orang membuka Bela Pengadaan, bukan di domain resmi toko.

### 2.3 Akar Masalah

- **Discovery:** calon pembeli tidak menemukan katalog dan kisaran harga dalam satu tempat yang bisa dicari.
- **Qualification:** admin harus menanyakan ulang budget, jumlah, tanggal, isian, dan alamat pada setiap percakapan.
- **Credibility:** segmen kantor dan instansi membutuhkan profil badan usaha, status pajak, dan dokumen harga resmi yang tidak tersedia di satu halaman.
- **Operational load:** pesanan besar masuk tanpa informasi kelayakan (MOQ, H-, kapasitas tanggal), sehingga admin harus menolak atau menjadwal ulang secara manual.

### 2.4 Tujuan Produk

1. **Menyatukan katalog dan portofolio visual** menggantikan tautan terpisah di Linktree.
2. **Mengumpulkan permintaan yang sudah terkualifikasi** melalui simulator paket yang menghasilkan rekap terstruktur ke WhatsApp admin.
3. **Menjadikan B2B/B2G pilar utama** dengan halaman legalitas, daftar harga resmi bertanggal, syarat gratis ongkir, dan formulir permintaan penawaran (RFQ).
4. **Memudahkan pengelolaan konten musiman dan harga** oleh staf internal melalui panel admin yang sederhana.
5. **Mengukur funnel** dari kunjungan, simulasi, hingga permintaan yang masuk, sebagai dasar perbaikan berkelanjutan.

### 2.5 Prinsip Produk

- **Bukan e-commerce.** Tidak ada keranjang, checkout, atau pembayaran online di MVP. Website mengumpulkan niat pesanan, bukan menjanjikan ketersediaan.
- **Harga publik adalah kisaran; harga pasti adalah dokumen resmi.** Katalog menampilkan "mulai dari" atau rentang, sedangkan harga pasti untuk instansi disajikan dalam PDF bertanggal berlaku.
- **Isian paket adalah preferensi, bukan jaminan.** Komposisi final dikonfirmasi admin sesuai ketersediaan dapur.
- **Satu sumber kebenaran.** Jam buka, nomor WhatsApp, tautan eksternal, dan harga hanya diubah dari panel admin.
- **Mobile-first dan ramah pelanggan senior.** Target utama adalah pengguna Instagram/TikTok di ponsel.

---

## 3. Target Pengguna (User Personas)

| Persona | Karakteristik & Kebutuhan Utama | Saluran Pilihan Saat Ini |
| :--- | :--- | :--- |
| **1. Pelanggan Harian & Keluarga (B2C)** | Warga Semarang atau perantau yang mencari roti klasik, jajan pasar tanpa pengawet, lauk kering, atau *frozen food* untuk sarapan/oleh-oleh. Ingin cepat cek jam buka, lokasi, menu, dan pesan instan. | Datang langsung (*walk-in*) atau [GrabFood](https://food.grab.com/id/id/restaurant/toko-roti-rapi-kauman-delivery/6-C2XFSE5VNNU2A6) |
| **2. Panitia Acara Sosial & Keluarga** | Mengurus konsumsi pengajian, arisan, syukuran, lamaran, atau pernikahan. Butuh melihat foto contoh tampahan/hantaran serta mencocokkan isi *snack box* dengan anggaran. | Instagram → [Linktree](https://linktr.ee/rotirapi) → WhatsApp |
| **3. Bagian Pengadaan / Panitia Kantor & Kampus (B2B/B2G)** | Membutuhkan konsumsi rapat, seminar, atau wisuda dalam jumlah besar dari vendor berbadan hukum resmi (CV) dengan kejelasan administrasi pajak, dokumen penawaran, dan pengiriman. Membandingkan vendor lewat harga per dus, MOQ, H-, dan status TKDN/pajak. | WhatsApp, [Bela Pengadaan](https://bela.gratisongkir.id/stores/store-634784f15211b) |
| **4. Admin Internal Toko Roti Rapi** | Staf toko yang menangani chat WhatsApp, memperbarui daftar harga, dan menayangkan katalog musiman. Membutuhkan antarmuka admin yang simpel dan mudah dipakai dari HP maupun komputer. | WhatsApp manual & Linktree |

**Implikasi desain per persona:**

- Persona 1 butuh tombol GrabFood dan rute Maps yang selalu terlihat, serta informasi jam buka yang akurat.
- Persona 2 butuh galeri visual dengan kisaran harga dan tombol "Tanya Paket Ini" yang otomatis menyebut nama paket.
- Persona 3 butuh dokumen, bukan sekadar foto: daftar harga bertanggal, status pajak, dan formulir RFQ.
- Persona 4 butuh alur singkat: ubah harga, ganti foto, dan tandai produk habis dalam hitungan detik.

---

## 4. Ruang Lingkup Produk (Scope)

### 4.1 Masuk dalam Ruang Lingkup (MVP / Fase 1)

- Website *mobile-first* dengan profil sejarah usaha ("Sejak 1958") dan keunggulan produk tanpa pengawet.
- Katalog produk terstruktur dengan delapan kategori toko, filter, dan pencarian.
- **Simulasi / Kalkulator Paket *Snack Box* & *Nasi Box*** berbasis tier dan preferensi, dengan validasi MOQ, H-, cut-off, dan kapasitas harian.
- Rekap pesanan otomatis ke WhatsApp admin, disertai kode inquiry dan pencatatan database.
- Galeri Tampahan, Hantaran Pernikahan/Lamaran, dan Parsel Musiman.
- Halaman **Layanan Kantor & Instansi (B2B/B2G)** berisi legalitas CV, status pajak, jangkauan pengiriman, **daftar harga PDF bertanggal**, bukti pengadaan, dan form RFQ.
- Integrasi tautan langsung ke [GrabFood](https://food.grab.com/id/id/restaurant/toko-roti-rapi-kauman-delivery/6-C2XFSE5VNNU2A6), [Bela Pengadaan](https://bela.gratisongkir.id/stores/store-634784f15211b), dan peta [Google Maps](https://maps.google.com/maps?cid=14359516041965824929).
- Panel Admin (CMS) untuk mengelola produk, paket, galeri, kalender kapasitas, dan status menu musiman.
- Inbox admin untuk menindaklanjuti inquiry dan RFQ.
- Kebijakan privasi dan mekanisme consent pada seluruh formulir.

### 4.2 Di Luar Ruang Lingkup MVP (Fase Lanjutan)

- Integrasi *payment gateway* otomatis (Midtrans/Xendit) dan manajemen stok *real-time* per menit. *Alasan: produk dibuat segar tanpa pengawet dan jadwal produksi dapur untuk pesanan massal perlu konfirmasi manual admin terlebih dahulu.*
- Sistem login/akun pelanggan (*membership* & poin loyalitas).
- Integrasi kurir otomatis berbasis API.
- Generator dokumen penawaran resmi (PDF) otomatis dari data RFQ.
- Multi-bahasa.
- Pembayaran DP online.

---

## 5. Arsitektur Informasi (Sitemap)

1. **Beranda (`/`)** — Hero *storytelling* "Cita Rasa Tradisional Sejak 1958", highlight produk unggulan, tombol cepat Simulasi *Snack Box*, tautan pesan eceran (GrabFood), bukti pengadaan, testimoni pelanggan, jam operasional, dan peta lokasi Kauman.
2. **Katalog Produk (`/katalog`)** — Daftar produk dengan delapan kategori yang sama dengan menu toko:
   - **Roti** (roti sobek, roti sisir, pisang ballen, kacang roll, ananastart, bluder, dll.)
   - **Basahan** (jajan pasar basah: coro bikang, getuk lindri, serabi Solo, wajik, dll.)
   - **Kletikan** (camilan kering: abon, serundeng, peyek kacang, keripik tempe, dll.)
   - **Frozen Food**
   - **Snack Box & Nasi Box**
   - **Tampahan**
   - **Hantaran**
   - **Parcel** (kategori musiman, tampil hanya saat diaktifkan)
   
   Setiap kartu menampilkan foto, nama, deskripsi singkat, **kisaran harga**, dan status (*Tersedia* / *Pre-Order* / *Habis*). Untuk Tampahan, Hantaran, dan Parcel, kartu mengarah ke galeri terkait.
3. **Simulasi Paket Acara (`/pesan-paket`)** — Fitur interaktif penyusunan *custom snack box* dan *nasi box* berdasarkan tier, preferensi isian, jumlah dus, dan tanggal acara, dengan validasi aturan operasional.
4. **Tampahan, Hantaran & Parsel (`/galeri-acara`)** — Katalog visual khusus acara lamaran, pernikahan, syukuran, dan parsel musiman (Lebaran/Natal/Tahun Baru), lengkap dengan kisaran harga dan tombol tanya via WhatsApp.
5. **Layanan Instansi & B2B (`/instansi`)** — Profil badan usaha CV. Toko Rapi, status pajak, katalog paket instansi (PDF bertanggal), syarat gratis ongkir (Kota Semarang, Kab. Semarang, Kab. Demak), tautan [Bela Pengadaan](https://bela.gratisongkir.id/stores/store-634784f15211b), bukti pengadaan, dan formulir permintaan penawaran (RFQ).
6. **Tentang Kami & Lokasi (`/tentang`)** — Kisah tiga generasi sejak 1958, komitmen bahan tanpa pengawet, jam buka, kontak WhatsApp/telepon, dan peta lokasi Jl. Kauman.
7. **FAQ (`/faq`)** — Pertanyaan berulang seputar MOQ, H-, pengiriman, pembayaran, isian paket, dan perubahan pesanan. (P1)
8. **Kebijakan Privasi (`/kebijakan-privasi`)** — Dasar hukum pemrosesan data, retensi, dan kontak permintaan penghapusan data. (P0)
9. **Panel Admin (`/admin`)** — Halaman terproteksi untuk staf Toko Roti Rapi, terdiri dari:
   - `/admin/produk` — CRUD produk, harga, status, foto.
   - `/admin/paket` — tier paket, MOQ, H-, kapasitas.
   - `/admin/galeri` — foto dan keterangan tampahan/hantaran/parcel.
   - `/admin/inbox` — inquiry dan RFQ beserta status tindak lanjut.
   - `/admin/kalender` — kuota harian, tanggal tutup, cut-off.
   - `/admin/pengaturan` — jam buka, nomor WA, tautan eksternal, mode musiman.

---

## 6. Kebutuhan Fungsional (Functional Requirements)

Prioritas: **P0** (Wajib ada di MVP), **P1** (Sangat disarankan di MVP), **P2** (Bisa menyusul).

| ID | Fitur | Deskripsi & Kriteria Penerimaan (Acceptance Criteria) | Prioritas |
| :--- | :--- | :--- | :---: |
| **FR-01** | **Katalog Produk & Filter** | Pengguna dapat memfilter produk berdasarkan delapan kategori toko dan mencari berdasarkan nama. Setiap kartu menampilkan foto, nama, deskripsi singkat, kisaran harga, dan label status (*Tersedia* / *Pre-Order* / *Habis*). Harga tampil sebagai teks (bukan gambar) dan dapat dibaca pembaca layar. Produk tanpa foto tidak dipublikasikan. | P0 |
| **FR-02** | **Simulasi *Custom Snack Box* & *Nasi Box*** | Pengguna memilih jenis paket, tier (mengikuti daftar harga resmi 23/01/2026: paket snack box Rp8.300–Rp19.400 dengan/tanpa minum; nasi box Rp25.000–Rp38.000 dari Bela Pengadaan — nilai final menunggu konfirmasi), preferensi isian (manis/gurih/seimbang, dengan/tanpa air mineral), jumlah dus, tanggal & jam acara, serta metode (Ambil di Toko / Antar). Sistem menghitung estimasi total secara *real-time* dan **menolak tanggal yang melanggar MOQ, H-, cut-off, atau kapasitas harian**, dengan pesan yang menjelaskan alasannya. Tersedia disclaimer bahwa isian final dikonfirmasi admin sesuai ketersediaan. | P0 |
| **FR-03** | **Checkout Rekap ke WhatsApp** | Tombol "Kirim Pesanan ke WhatsApp" menyimpan inquiry ke database terlebih dahulu, menerbitkan kode unik (contoh: `RR-20261203-001`), lalu membuka `wa.me` dengan teks rapi berisi: kode, nama pemesan, instansi (opsional), jenis & tier paket, preferensi isian, jumlah dus, estimasi total, tanggal & jam, metode, serta alamat tujuan. Jika teks melebihi batas aman URL, sistem mengirim ringkasan dan mengandalkan kode inquiry. Tersedia fallback salin teks dan WhatsApp Web untuk pengguna desktop. | P0 |
| **FR-04** | **Rute Pesan Eceran (GrabFood)** | Pada produk satuan/harian, tersedia tombol pintas menuju halaman [GrabFood Toko Roti Rapi](https://food.grab.com/id/id/restaurant/toko-roti-rapi-kauman-delivery/6-C2XFSE5VNNU2A6). Ditampilkan catatan bahwa harga GrabFood dapat berbeda dari harga toko. | P0 |
| **FR-05** | **Galeri Tampahan, Hantaran & Parsel Musiman** | Menampilkan foto contoh tampahan, hantaran, dan parsel dengan keterangan isi/kisaran harga serta tombol "Tanya Paket Ini via WA" yang otomatis menyertakan nama paket yang diklik. Galeri dapat difilter per kategori dan diberi label musiman. | P0 |
| **FR-06** | **Halaman B2B & Form RFQ Instansi** | Menampilkan profil **CV. Toko Rapi** (PKP mikro), status pajak per produk, jangkauan pengiriman beserta syarat gratis ongkir Kota Semarang, Kab. Semarang, dan Kab. Demak, **daftar harga PDF bertanggal berlaku**, bukti pengadaan (jumlah produk terjual dan testimoni yang disetujui), serta formulir RFQ berisi Nama Instansi, PIC, Jabatan, No. WA/Email, Jenis Kebutuhan, Jumlah, Tanggal Acara, Perkiraan Anggaran (opsional), dan Catatan. Formulir menyimpan data ke `inquiries`, menampilkan estimasi respons 1×24 jam kerja, dan memicu notifikasi ke admin. | P0 |
| **FR-07** | **Informasi Operasional & Lokasi Dinamis** | Menampilkan jam buka per hari dari pengaturan CMS, status buka/tutup otomatis berdasarkan jam lokal WIB, disclaimer "jam dapat berubah — konfirmasi via WhatsApp", tombol arah Google Maps, dan metode pembayaran yang diterima (Tunai, Debit, QRIS/NFC). Peta ditampilkan sebagai gambar statis yang membuka Google Maps saat diklik, bukan iframe berat di atas fold. | P0 |
| **FR-08** | **Panel Admin (CMS) Sederhana** | Admin dapat login dengan email & password untuk: CRUD produk, memperbarui harga, mengganti foto (otomatis dikompresi ke WebP dan di-resize), menandai produk habis/PO, mengelola tier paket, serta mengaktifkan atau menyembunyikan kategori musiman dengan satu tombol. Setiap perubahan harga dan status dicatat di `audit_log`. Editor tidak mengizinkan HTML bebas yang dapat merusak layout. | P0 |
| **FR-09** | **Pencatatan Log & Inbox Permintaan** | Setiap kali pengguna menekan kirim simulasi paket atau mengirim RFQ, sistem menyimpan ringkasan ke tabel `inquiries` **sebelum** redirect. Admin memiliki inbox dengan filter status (`new`/`contacted`/`quoted`/`confirmed`/`done`/`cancelled`, ditampilkan sebagai Baru/Dihubungi/Penawaran/Konfirmasi/Selesai/Batal), detail permintaan, catatan internal, ekspor CSV, dan notifikasi WhatsApp/email untuk permintaan baru. | P0 |
| **FR-10** | **Pengaturan Nomor WhatsApp & Tautan Eksternal** | Admin dapat mengubah nomor WhatsApp tujuan (memisahkan WA eceran dan WA pesanan besar bila diperlukan), tautan GrabFood, Bela Pengadaan, Instagram, TikTok, dan Google Maps langsung dari menu Pengaturan tanpa mengubah kode. | P1 |
| **FR-11** | **Kebijakan Privasi & Consent** | Seluruh formulir publik memiliki checkbox persetujuan dengan tautan kebijakan privasi. Data disimpan hanya untuk tujuan menindaklanjuti permintaan, dengan masa retensi yang disepakati (usulan 12 bulan), akses terbatas pada admin, dan mekanisme penghapusan atas permintaan pemilik data. | P0 |
| **FR-12** | **Kalender Kapasitas & Mode Musiman** | Admin dapat menetapkan kuota pesanan per tanggal, menutup tanggal tertentu, dan mengatur cut-off pemesanan. Ketika mode musiman (contoh: Parcel Lebaran) diaktifkan, banner, kategori khusus, dan batas pre-order tampil otomatis di seluruh halaman terkait. Simulator membaca data ini sebelum mengizinkan pengiriman. | P0 |
| **FR-13** | **Daftar Harga Instansi PDF** | PDF dihasilkan dari data CMS dengan kop CV. Toko Rapi, tanggal berlaku, status pajak, MOQ, H-, dan cakupan pengiriman. Setiap versi yang diunggah disimpan sebagai riwayat agar dokumen lama tidak tercampur. Unduhan tersedia tanpa login; formulir RFQ tetap terpisah untuk menangkap leads. | P1 |
| **FR-14** | **SEO Lokal & Structured Data** | Setiap halaman memiliki title, meta description, canonical, dan heading semantik. Website menyertakan schema `Bakery`/`LocalBusiness` dengan nama, alamat, jam buka, dan nomor telepon yang konsisten (NAP), sitemap XML, serta schema `FAQPage` pada halaman FAQ. | P1 |
| **FR-15** | **FAQ Publik** | Menampilkan pertanyaan yang paling sering muncul di inbox (MOQ, H-, pengiriman, pembayaran, isian paket, perubahan pesanan) dalam format akordeon yang mudah dibaca di HP. Konten dikelola dari CMS dan dapat diubah tanpa deploy. | P1 |

---

## 7. Alur Pengguna Utama (User Flows)

### Alur A: Pembelian Harian / Eceran

1. Pengguna membuka website dari bio Instagram/TikTok atau pencarian Google.
2. Pengguna masuk ke halaman **Katalog (`/katalog`)** dan memfilter kategori.
3. Pengguna melihat keterangan bahwa produk dibuat segar setiap pagi dan stok menyesuaikan ketersediaan outlet.
4. Pengguna memilih **"Pesan via GrabFood"** untuk pengantaran instan atau **"Lihat Rute ke Toko"** untuk belanja langsung di Jl. Kauman.

### Alur B: Pemesanan *Custom Snack Box* via Website

1. Pengguna masuk ke halaman **Simulasi Paket Acara (`/pesan-paket`)**.
2. Pengguna memilih jenis paket dan tier, atau memasukkan target *budget* per dus.
3. Pengguna memilih preferensi isian (manis/gurih/seimbang, dengan/tanpa air) dan jumlah dus.
4. Sistem memvalidasi MOQ, H-, cut-off, dan kapasitas tanggal; jika tidak lolos, pengguna diarahkan ke WhatsApp dengan pesan yang menjelaskan kendalanya.
5. Pengguna mengisi Nama, Tanggal Acara, Jam Ambil/Kirim, metode, dan alamat (jika antar).
6. Sistem menghitung estimasi total dan menampilkan disclaimer isian.
7. Pengguna menekan **"Konfirmasi Pesanan via WhatsApp"** → sistem menyimpan inquiry dan menerbitkan kode, lalu membuka WhatsApp admin dengan format pesan lengkap.
8. Admin menerima notifikasi, membuka inbox, dan menindaklanjuti dengan status yang terdokumentasi.

### Alur C: Permintaan Penawaran Instansi (B2B/B2G)

1. Pengguna dari kantor/kampus membuka `/instansi` dari Google atau tautan yang dibagikan.
2. Pengguna melihat legalitas CV, status pajak, cakupan pengiriman, bukti pengadaan, dan mengunduh **daftar harga PDF bertanggal**.
3. Pengguna mengisi form RFQ: instansi, PIC, kontak, jenis kebutuhan, jumlah, tanggal, dan anggaran.
4. Sistem menyimpan inquiry bertipe `rfq`, menampilkan estimasi respons, dan memberi notifikasi ke admin.
5. Admin menindaklanjuti melalui WhatsApp/email, mengubah status di inbox, dan mengirim penawaran resmi di luar sistem (fase MVP).
6. Rincian permintaan tetap tersimpan untuk laporan bulanan.

### Alur D: Operasional Admin Harian

1. Admin login ke `/admin/inbox` untuk melihat permintaan baru.
2. Admin menghubungi pemesan, mengubah status, dan menambahkan catatan internal.
3. Admin memperbarui harga di `/admin/produk` bila diperlukan; perubahan tercatat di audit log.
4. Menjelang musim ramai, admin mengatur kuota dan cut-off di `/admin/kalender` serta mengaktifkan mode musiman.
5. Admin mengekspor rekap bulanan untuk evaluasi.

---

## 8. Rancangan Data Awal (Data Model)

Struktur entitas inti yang dibutuhkan pada basis data relasional (misalnya MySQL/PostgreSQL):

| Entitas / Tabel | Atribut Utama | Keterangan |
| :--- | :--- | :--- |
| `categories` | `id`, `name`, `slug`, `is_seasonal`, `is_active`, `sort_order` | Mengatur kategori menu dan *toggle* kategori musiman (misal: Parcel Lebaran). |
| `products` | `id`, `category_id`, `name`, `slug`, `description`, `price_min`, `price_max`, `price_note`, `unit`, `min_order`, `lead_time_days`, `tax_status`, `order_type` (`ready`/`po`), `is_available`, `is_featured`, `sort_order` | Menyimpan item satuan maupun paket tetap. `price_min`/`price_max` menggantikan `price` tunggal agar sesuai konsep "kisaran harga". `tax_status` menampung status PPN/PPh/Pajak Daerah. |
| `product_images` | `id`, `product_id`, `url`, `alt_text`, `sort_order` | Satu produk dapat memiliki beberapa foto; mendukung galeri dan SEO gambar. |
| `package_templates` | `id`, `name`, `type` (`snack_box`/`nasi_box`/`tampahan`), `tier`, `base_price`, `includes_packaging`, `packaging_price`, `includes_drink`, `drink_price`, `min_order`, `max_order_quantity`, `lead_time_days`, `composition_note`, `is_active` | Template paket untuk Simulasi Paket Acara. `composition_note` menampung disclaimer "isian menyesuaikan ketersediaan". |
| `galleries` | `id`, `title`, `category` (`tampahan`/`hantaran`/`parcel`), `image_url`, `image_alt`, `caption`, `price_min`, `price_max`, `is_seasonal`, `is_active`, `sort_order` | Portofolio visual acara khusus. |
| `faqs` | `id`, `question`, `answer`, `category`, `sort_order`, `is_active` | Konten FAQ yang dikelola dari CMS agar staf bisa menambah pertanyaan berulang. |
| `inquiries` | `id`, `inquiry_code`, `customer_name`, `phone`, `email`, `organization`, `inquiry_type` (`custom_box`/`rfq`/`hantaran`), `event_date`, `event_time`, `method` (`pickup`/`delivery`), `address`, `quantity`, `estimated_total`, `details_json`, `status` (`new`/`contacted`/`quoted`/`confirmed`/`done`/`cancelled`), `admin_notes`, `consent_at`, `consent_version`, `created_at`, `updated_at` | Rekap pesanan/permintaan penawaran. `inquiry_code` dipakai di pesan WhatsApp. |
| `production_calendar` | `id`, `date`, `max_boxes`, `is_closed`, `cut_off_at`, `notes` | Mengatur kapasitas harian (dalam jumlah dus) dan tanggal tutup; pemakaian dihitung dari inquiry aktif, bukan kolom tersendiri. |
| `site_settings` | `key`, `value` | Menyimpan jam buka per hari, nomor WA eceran/instansi, tautan GrabFood/Bela Pengadaan/Instagram/TikTok, mode musiman, dan versi daftar harga. |
| `price_lists` | `id`, `version`, `valid_from`, `valid_until`, `file_url`, `is_active`, `created_by` | Riwayat daftar harga instansi PDF yang bertanggal. |
| `users` | `id`, `name`, `email`, `password_hash`, `role` (`owner`/`admin`), `is_active`, `last_login_at` | Akses login ke Panel Admin. |
| `audit_log` | `id`, `user_id`, `entity`, `entity_id`, `action`, `diff_json`, `created_at` | Jejak perubahan harga, status, dan pengaturan. |

---

## 9. Kebutuhan Non-Fungsional (Non-Functional Requirements)

### 9.1 Desain & Aksesibilitas

- **Mobile-first & responsif:** navigasi dan tombol WhatsApp mudah dijangkau satu tangan (*thumb-friendly*), target sentuh minimal 44×44 px.
- **Ramah pelanggan senior:** ukuran teks isi minimal 16 px, kontras minimal 4.5:1, hindari teks abu-abu tipis di atas krem.
- **Identitas visual hangat & klasik:** palet cokelat roti, krem/gading, aksen emas lembut; tipografi mudah dibaca semua usia.
- **Konsistensi visual:** foto makanan menggunakan rasio seragam; placeholder disediakan bila foto belum tersedia, tetapi produk tanpa foto tidak dipublikasikan.

### 9.2 Performa

- **LCP < 2,5 detik** pada jaringan seluler 4G untuk halaman utama dan katalog.
- Seluruh foto dikompresi otomatis ke WebP/AVIF, menggunakan `srcset`, dan *lazy loading* di bawah fold.
- **Peta tidak di-embed sebagai iframe di atas fold**; gunakan gambar statis yang membuka Google Maps saat diklik.
- Aset font di-*subset* dan dimuat dengan `font-display: swap`.
- Staf tidak perlu mengompresi gambar secara manual; pipeline di CMS yang menangani.

### 9.3 SEO Lokal Semarang

- Struktur heading semantik dan meta tag untuk kata kunci lokal ("toko roti legendaris Semarang", "snack box Kauman Semarang", "jajan pasar tanpa pengawet Semarang").
- *Structured data* `LocalBusiness`/`Bakery` dengan NAP (nama, alamat, telepon) yang identik di website, Google Business Profile, Instagram, dan Bela Pengadaan.
- Harga dan informasi penting disajikan sebagai teks, bukan gambar.
- Sitemap XML, `robots.txt`, dan canonical URL.
- Tautan website ditambahkan ke Google Business Profile, bio Instagram, TikTok, Linktree, dan Bela Pengadaan.

### 9.4 Keamanan

- HTTPS/SSL di seluruh halaman.
- Proteksi CSRF pada form RFQ, simulator, dan panel admin.
- Validasi input dan *output encoding* untuk mencegah SQL Injection/XSS.
- *Rate limiting* pada formulir publik dan percobaan login.
- Password disimpan dengan algoritma hash modern (Argon2id/bcrypt).
- Pembatasan hak akses berdasarkan role dan pencatatan audit untuk perubahan data penting.

### 9.5 Privasi & Kepatuhan

- Sesuai UU No. 27/2022 tentang Pelindungan Data Pribadi: consent eksplisit, tujuan penggunaan yang jelas, retensi terbatas, dan hak penghapusan.
- Data inquiry hanya dapat diakses admin yang berwenang.
- Ekspor CSV dibatasi dan dicatat di audit log.

### 9.6 Keandalan & Pemeliharaan

- Backup database harian dengan retensi minimal 14 hari.
- Monitoring uptime dan error tracking.
- Halaman error kustom yang tetap menampilkan tombol WhatsApp.
- Dokumentasi singkat operasional (cara update harga, foto, dan mode musiman) untuk staf.

---

## 10. Metrik Keberhasilan (Success Metrics)

Karena data internal penjualan saat ini belum tersedia, lakukan **pencatatan baseline selama 2 minggu** sebelum peluncuran (jumlah chat masuk per hari, jenis pertanyaan berulang, waktu rata-rata menjawab, jumlah pesanan besar per bulan).

| Metrik | Definisi | Baseline | Target |
| :--- | :--- | :--- | :--- |
| **Konversi simulasi ke WhatsApp** | Pengunjung `/pesan-paket` yang menekan "Kirim Pesanan" dibagi total pengunjung halaman | Diukur saat soft launch | `[Target % bersama klien]` |
| **Inquiry terkualifikasi** | Jumlah inquiry dengan data lengkap (tanggal, jumlah, kontak) per bulan | 0 (belum ada pencatatan) | `[Target jumlah/bulan]` |
| **RFQ instansi** | Jumlah permintaan penawaran per bulan dan estimasi nilainya | Diukur dari chat manual | `[Target jumlah dan nilai/bulan]` |
| **Waktu respons admin** | Median waktu dari inquiry masuk hingga balasan pertama | Diukur pada baseline | Turun ≥ 30% |
| **Unduhan daftar harga** | Jumlah unduhan PDF instansi per bulan | 0 | `[Target/bulan]` |
| **Trafik organik lokal** | Sesi dari Google untuk kata kunci roti/snack box/jajan pasar Semarang | Dicatat dari Search Console | Naik dalam 3 bulan |
| **Pesanan musiman** | Jumlah pre-order Parcel Lebaran yang masuk via website | Diukur manual | `[Target]` |

---

## 11. Rencana Implementasi Bertahap

| Fase | Fokus Pekerjaan | Output Utama |
| :--- | :--- | :--- |
| **Fase 1: Validasi & Aturan Bisnis** | Wawancara pemilik, verifikasi daftar menu & harga delapan kategori, **penetapan MOQ, H-, cut-off, kapasitas harian, dan status pajak per produk**, konfirmasi jam buka, pengumpulan foto, keputusan domain & email resmi, pencatatan baseline. | Daftar menu final, aturan operasional tertulis, aset foto, persetujuan wireframe. |
| **Fase 2: Desain UI/UX** | Prototipe *mobile-first* untuk Beranda, Katalog, Simulasi Paket, Instansi, dan Inbox Admin; uji kegunaan dengan 3–5 pelanggan dan 1 staf toko. | Desain interaktif (Figma) yang disetujui klien. |
| **Fase 3: Pengembangan MVP** | Implementasi frontend, backend, database, simulator, RFQ, inbox admin, CMS, PDF harga, consent & kebijakan privasi, SEO teknis. | Aplikasi web berjalan di server *staging*. |
| **Fase 4: Pengujian & Peluncuran** | Uji alur di berbagai HP, uji beban kapasitas, pelatihan staf, pemasangan domain, pembaruan tautan di Google Business Profile, Instagram, TikTok, Linktree, dan Bela Pengadaan, backup & monitoring. | Website *live*, buku panduan singkat admin, laporan 30 hari pertama. |

**Prasyarat yang harus selesai sebelum Fase 2 dimulai:** MOQ, H-, cut-off, kapasitas harian, harga tier final, status pajak, jam buka final, dan keputusan nomor WhatsApp.

---

## 12. Hal yang Perlu Dikonfirmasi ke Pemilik Usaha (Open Questions)

### A. Operasional & Produksi

1. Berapa **MOQ** dan **batas waktu H-berapa** untuk *snack box*, *nasi box*, tampahan, dan hantaran?
2. Berapa **kapasitas maksimum per tanggal** (misal: maksimal 150 dus/hari) dan apakah ada tanggal yang harus ditutup?
3. Apakah ada **cut-off same-day order**, dan jam berapa?
4. Bagaimana prosedur perubahan atau pembatalan pesanan setelah inquiry masuk?
5. **Jam buka final:** bio Instagram menyebut 06.30–14.30 setiap hari, sementara draft awal memakai 06.30–15.00 (Senin–Sabtu) dan 06.30–10.00 (Minggu). Mana yang benar, dan apakah toko buka setiap hari?

### B. Harga, Pajak & Pembayaran

6. Apakah harga tier sudah termasuk **dus kemasan dan air gelas**, atau dihitung terpisah seperti di Bela Pengadaan (Dus Snack Rp1.300, Dus LK Rp1.400, Dus LC Rp1.700, Aqua gelas Rp950)? Apakah daftar harga bertanggal **23/01/2026** (snack box Rp8.300–Rp19.400) masih berlaku pada Desember 2026?
7. Apakah harga di website disamakan dengan harga toko fisik, harga GrabFood, atau harga Bela Pengadaan? Mana yang menjadi acuan publik?
8. Status pajak final per produk: PPN, PPh, Pajak Daerah, atau bebas? Mengapa di Bela Pengadaan statusnya berbeda-beda antar item?
9. Apakah harga akan ditampilkan di website atau hanya "hubungi kami" untuk segmen instansi?
10. Metode pembayaran apa saja yang benar-benar diterima (tunai, debit, QRIS, transfer)?
11. Apakah **gratis ongkir** hanya berlaku untuk transaksi melalui Bela Pengadaan, atau juga untuk pesanan langsung ke toko? Berapa minimum order dan radiusnya?

### C. Kanal & Angka

12. Apakah akan ada **nomor WhatsApp terpisah** antara pesanan eceran dan pesanan besar/instansi? Siapa PIC masing-masing?
13. Apakah boleh menampilkan angka **56.643 produk terjual** dan rating 5/66 ulasan dari Bela Pengadaan di halaman instansi?
14. Apakah ada instansi/kampus yang bersedia disebut sebagai klien referensi?

### D. Aset, Legalitas & Merek

15. Apakah produk sudah memiliki **sertifikat halal dan PIRT/BPOM**? Boleh ditampilkan?
16. Apakah tersedia dokumen **NIB, NPWP, dan izin usaha** yang boleh dicantumkan di halaman instansi?
17. Apakah toko sudah memiliki **aset foto produk resolusi tinggi** atau perlu sesi foto sebelum peluncuran?
18. Siapa staf internal yang akan bertugas memperbarui harga, foto, dan katalog musiman?
19. Domain dan email resmi: apakah menggunakan `rotirapi.com` / `tokorotirapi.id` dan email berdomain (bukan Yahoo) untuk kredibilitas B2G?
20. Nama brand yang dipakai konsisten: "Toko Roti Rapi", "Toko Roti dan Toko Kue Rapi", atau "Rapi Bakery"?

---

## 13. Asumsi & Keputusan yang Dikunci

Keputusan berikut diambil sebagai dasar revisi dan dapat diubah hanya melalui persetujuan pemilik usaha:

1. Website **tidak** memiliki checkout atau pembayaran online pada MVP.
2. Simulator memakai pendekatan **tier + preferensi**, bukan pemilihan isian per item.
3. Katalog publik menampilkan **kisaran harga**; harga pasti untuk instansi disajikan dalam **PDF bertanggal**.
4. Kategori katalog mengikuti **delapan kategori internal toko**.
5. Setiap permintaan disimpan ke database **sebelum** redirect ke WhatsApp.
6. Jam buka, nomor WA, dan tautan eksternal hanya diubah melalui CMS.
7. Data pribadi diproses dengan consent dan kebijakan privasi yang dapat diakses publik.

---

## 14. Riwayat Revisi

| Versi | Tanggal | Perubahan | Penyusun |
| :--- | :--- | :--- | :--- |
| 1.0 | 3 Desember 2026 | Draft awal | Tim proyek |
| 1.1 | 3 Desember 2026 | Audit kanal digital; B2G naik ke P0; simulator berbasis tier; taksonomi delapan kategori; aturan MOQ/H-/kapasitas; log & inbox P0; consent & privasi; CMS dipersempit; data model dilengkapi; open questions diperluas | Tim proyek |
