# Design References — Toko Roti Rapi

Riset referensi desain untuk website Toko Roti Rapi. Tujuan dokumen ini bukan menyalin tampilan, melainkan mengambil **pola struktur, hierarki, dan strategi visual** yang relevan.

- **Tanggal riset:** 3 Desember 2026
- **Screenshot:** [`references/screenshots/`](../../../references/screenshots/)
- **Dokumen terkait:** [`design.md`](../../../design.md), [`prd_website_toko_roti_rapi.md`](prd_website_toko_roti_rapi.md)

## 1. Kriteria Pemilihan

Referensi dipilih karena memenuhi setidaknya tiga hal:

1. **Relevan dengan positioning:** warisan/heritage, bakery, jajan pasar, atau katering.
2. **Menjual produk nyata:** foto makanan menjadi bukti utama, bukan ilustrasi generik.
3. **Jalur konversi jelas:** katalog → paket → WhatsApp/RFQ, bukan sekadar profil.
4. **Kualitas visual:** tipografi, warna, dan grid yang bisa dipelajari.
5. **Relevan secara lokal:** ada contoh Indonesia/Semarang untuk konteks pasar.

## 2. Ringkasan Referensi

| # | Situs | Kategori | Kekuatan utama | Yang diambil untuk Rapi |
| :--- | :--- | :--- | :--- | :--- |
| 1 | [Artojoyo Catering](https://artojoyocatering.com/) | Katering Semarang | Hero produk + harga, CTA WhatsApp, katalog menu | Struktur hero, kartu menu, sticky WhatsApp |
| 2 | [Toko Oen](https://tokooen.com/) | Heritage Semarang | Cerita sejarah, katalog, layanan antar | Narasi "sejak 1936", navigasi oleh-oleh/katalog |
| 3 | [Holland Bakery](https://www.hollandbakery.co.id/) | Bakery nasional | Kategori lengkap, "Choose Your Moment", snack box, FAQ | IA katalog dan konteks acara |
| 4 | [Fortnum & Mason — Hampers](https://www.fortnumandmason.com/hampers) | Hampers premium | Filter occasion, isi paket, "create your own" | Halaman parcel/hantaran dan rincian isi |
| 5 | [Leaven & Co](https://www.leavenco.nyc/) | B2B wholesale bakery | Nada B2B, "Get Samples", tipografi tegas | Halaman instansi dan RFQ |
| 6 | [Boudin Bakery](https://www.boudinbakery.com/) | Heritage + catering | CTA Pickup/Delivery/Catering di header | Hierarki CTA dan bukti warisan |
| 7 | [Tartine Bakery](https://www.tartinebakery.com/) | Editorial bakery | Minimal, fotografi atmosferik, lokasi | Hero editorial dan halaman tentang |
| 8 | [Poilâne](https://www.poilane.com/) | Heritage Paris | Hero sinematik, tipografi besar, cerita | Hero "sejak 1958" dan mood |
| 9 | [Bluebird Bakery](https://bluebirdbakery.co.uk/) | Artisan bakery | Kontras gelap, cerita bahan, founder | Palet kontras dan storytelling bahan |
| 10 | [Press Butter Sand](https://buttersand.com/) | Japanese confectionery | Hero gelap, fotografi besar, label Futura, tombol sudut potong, grid rambut | Arah "Rapi Editorial" 3 Desember 2026: tipografi, geometri, ritme section |

## 3. Screenshot

| Artojoyo (Semarang) | Toko Oen (Semarang) |
| :---: | :---: |
| ![Artojoyo](../../../references/screenshots/artojoyo.jpg) | *Screenshot tidak tersedia: sertifikat TLS gagal saat riset.* |

| Holland Bakery | Fortnum & Mason |
| :---: | :---: |
| ![Holland Bakery](../../../references/screenshots/holland-bakery.jpg) | ![Fortnum & Mason](../../../references/screenshots/fortnum-hampers.jpg) |

| Leaven & Co | Boudin Bakery |
| :---: | :---: |
| ![Leaven & Co](../../../references/screenshots/leaven-co.jpg) | ![Boudin Bakery](../../../references/screenshots/boudin-bakery.jpg) |

| Tartine Bakery | Poilâne |
| :---: | :---: |
| ![Tartine](../../../references/screenshots/tartine-bakery.jpg) | ![Poilâne](../../../references/screenshots/poilane.jpg) |

| Bluebird Bakery |
| :---: |
| ![Bluebird](../../../references/screenshots/bluebird-bakery.jpg) |

> Screenshot diambil pada viewport desktop, 3 Desember 2026. Tampilan situs dapat berubah. Modal cookie yang terlihat di Fortnum & Mason adalah perilaku asli situs, bukan bagian dari desain yang direkomendasikan.

## 4. Analisis Pola

### 4.1 Heritage storytelling

**Contoh:** Toko Oen, Boudin, Poilâne, Tartine.

Yang bekerja:

- Satu hero besar dengan satu pesan; tahun berdiri menjadi *eyebrow* atau bagian dari headline.
- Foto suasana toko, tangan yang bekerja, dan produk close-up — bukan stok foto.
- Cerita ditempatkan setelah produk, atau di halaman terpisah, agar katalog tetap mudah diakses.
- Tipografi serif besar memberi kesan arsip/editorial.
- Navigasi tetap sederhana; tidak semua cerita dimasukkan ke beranda.

Yang perlu diwaspadai:

- Hero sinematik bisa memperlambat LCP. Untuk Rapi, gunakan foto statis teroptimasi, bukan video autoplay.
- Terlalu editorial bisa membuat pengguna tidak menemukan harga. Katalog dan CTA harus tetap di atas fold.

**Untuk Rapi:** pakai "Sejak 1958" sebagai jangkar, tetapi CTA "Pesan Paket" dan "Lihat Katalog" harus terlihat tanpa scroll.

### 4.2 Katalog & arsitektur informasi

**Contoh:** Holland Bakery, Artojoyo.

Yang bekerja:

- Kategori produk jelas dan saling eksklusif.
- "Choose Your Moment" milik Holland Bakery menghubungkan produk dengan acara (coffee break, gathering, snack, dessert, birthday) — pola yang sangat relevan untuk Rapi.
- Kartu produk menampilkan foto, nama, harga, dan aksi.
- FAQ dan store locator mengurangi pertanyaan berulang.

Yang perlu diwaspadai:

- Navigasi Holland Bakery padat; untuk Rapi cukup 6 item utama.
- Katalog besar cenderung menampilkan terlalu banyak produk per layar; Rapi cukup 8 kategori dan ±100 SKU.

**Untuk Rapi:** kategori Roti, Basahan, Kletikan, Frozen, Snack Box & Nasi Box, Tampahan, Hantaran, Parcel — dengan filter dan status.

### 4.3 Simulator / paket

**Contoh:** Fortnum & Mason ("Create Your Own Hamper", "What's inside?"), Artojoyo (kartu paket dengan harga), Holland Bakery (snack box).

Yang bekerja:

- Isi paket ditampilkan eksplisit, tetapi tetap memberi ruang personalisasi.
- Harga per paket terlihat; pengguna tidak perlu chat untuk tahu kisaran.
- "Create your own" dipisahkan dari paket siap beli.
- Jumlah item dan isi paket ditampilkan sebelum CTA.

**Untuk Rapi:** tampilkan tier, isi ringkas, harga mulai, lalu preferensi. Jangan memaksa pengguna memilih 20 item satu per satu.

### 4.4 Hantaran & parcel

**Contoh:** Fortnum & Mason, halaman parcel Toko Roti Rapi saat ini.

Yang bekerja:

- Filter berdasarkan acara/budget.
- Isi paket dirinci; pembeli tahu apa yang didapat.
- Foto packaging menjadi bagian dari nilai, bukan sekadar produk.
- Kategori musiman (Lebaran/Natal) diberi label jelas.

**Untuk Rapi:** halaman `/galeri-acara` perlu kartu per paket: foto, isi, kisaran harga, dan CTA "Tanya Paket Ini". Tampilkan tanggal pre-order untuk parcel musiman.

### 4.5 B2B / instansi

**Contoh:** Leaven & Co, Boudin Catering, serta pola halaman B2B pada umumnya.

Yang bekerja:

- Audiens disebut eksplisit ("Craft Bakers for Chefs").
- CTA B2B berbeda dari CTA retail: "Get Samples", "Catering", "Request Quote".
- Bahasa formal, ringkas, dan berbasis kapasitas.
- Dokumen dan bukti (sertifikasi, pengalaman) mudah ditemukan.

**Untuk Rapi:** halaman `/instansi` harus menjawab: siapa badan usahanya, pajaknya bagaimana, bisa kirim ke mana, berapa MOQ/H-, dan bagaimana meminta penawaran. Gunakan bahasa formal, bukan bahasa promo B2C.

### 4.6 Mobile & CTA

**Contoh:** Artojoyo (sticky WhatsApp), Boudin (Pickup/Delivery/Catering di header).

Yang bekerja:

- Satu CTA utama selalu terlihat di mobile.
- Aksi sekunder tidak bersaing secara visual.
- Label CTA berupa verba: "Pesan Sekarang", "Konsultasi Gratis", bukan "Submit".

**Untuk Rapi:** sticky bar mobile berisi "Pesan Paket" (utama) dan "WhatsApp" (sekunder); di halaman instansi, "Minta Penawaran" dan "Unduh Harga".

## 5. Tiga Arah Desain

### Arah A — "Warisan Kauman" (rekomendasi visual)

**Referensi:** Toko Oen, Poilâne, Tartine, Boudin.

- Palet krem, cokelat tua, emas lembut (sesuai `design.md`).
- Tipografi serif untuk headline, sans untuk UI.
- Foto besar: roti sobek, jajan pasar, tangan memegang produk, suasana toko.
- Timeline 1958 → generasi ketiga → hari ini.
- Hero editorial, tetapi CTA tetap jelas.

**Risiko:** terlalu banyak cerita, katalog tenggelam. Mitigasi: cerita maksimal satu section di beranda; katalog dan simulator selalu satu klik.

### Arah B — "Rapi & Praktis" (rekomendasi konversi)

**Referensi:** Artojoyo, Holland Bakery.

- Kartu paket dengan harga dan isi.
- Filter kategori dan pencarian.
- CTA WhatsApp menempel.
- Info MOQ, H-, dan pengiriman terlihat.

**Risiko:** terasa seperti katering generik. Mitigasi: foto asli, tipografi hangat, dan cerita singkat "Sejak 1958".

### Arah C — "Rapi untuk Acara" (rekomendasi B2B/premium)

**Referensi:** Fortnum & Mason, Leaven & Co.

- Halaman instansi formal dengan dokumen dan bukti.
- Halaman parcel/hantaran seperti katalog hadiah: isi, packaging, budget.
- Nada tenang, rapi, tidak promosi berlebihan.

**Risiko:** terasa mahal dan jauh dari UMKM. Mitigasi: tampilkan "mulai dari", bukti lokal, dan foto asli toko.

**Rekomendasi akhir:** gabungkan **A sebagai kulit visual**, **B sebagai arsitektur konversi**, dan **C untuk `/instansi` + `/galeri-acara`**.

## 6. Ambil / Jangan

| Pola | Ambil | Jangan |
| :--- | :--- | :--- |
| Hero foto besar | Foto asli, satu pesan, dua CTA | Video autoplay berat |
| Serif headline | Kesan warisan dan editorial | Serif tipis yang sulit dibaca senior |
| Katalog kategori | 8 kategori, filter, harga teks | Grid tanpa konteks/acara |
| Kartu paket | Isi, harga, CTA | Harga disembunyikan total |
| B2B | Bahasa formal, bukti, RFQ | Foto stok kantor |
| Hampers | Rincian isi, occasion, budget | Terlalu banyak pilihan tanpa panduan |
| Cookie consent | Banner bawah yang tidak menghalangi | Modal penuh di atas hero |
| Newsletter | Form di footer | Popup saat baru masuk |
| Carousel | Maksimal satu, tanpa auto-rotate | Tiga carousel di beranda |
| Navigasi | 6 item utama | 10+ item di header |

## 7. Temuan & Anti-Pattern

1. **Domain Roti Ganep tidak lagi menampilkan toko.** Saat riset, `rotiganep.com` menampilkan situs judi, bukan toko roti — kemungkinan domain kedaluwarsa/diambil alih. Ini pengingat untuk memantau domain, sertifikat, dan DNS. Jangan menautkan situs tersebut.
2. **Toko Oen gagal TLS saat riset.** Browser menolak sertifikat dengan `ERR_CERT_DATE_INVALID`. Bisa jadi masalah sementara atau konfigurasi; tetap perlu diverifikasi. Website Rapi harus memantau masa berlaku sertifikat.
3. **Modal cookie Fortnum & Mason menutupi hampers.** Untuk Rapi, gunakan banner persetujuan yang tidak menghalangi konten.
4. **Popup newsletter Leaven & Co.** Mengganggu first impression; letakkan form di footer.
5. **Navigasi Holland Bakery padat.** Ambil kategori, buang kerumitan.
6. **Promo carousel Boudin.** Efektif untuk promo, tetapi untuk Rapi gunakan hero statis agar pesan utama tidak berganti.
7. **Hero Tartine terlalu blur.** Suasananya kuat, tetapi produk kurang jelas; Rapi butuh foto produk yang tajam.
8. **Harga dalam gambar.** Banyak kompetitor masih melakukannya; Rapi harus menampilkan harga sebagai teks.
9. **Roti Besok Lagi tidak dapat diakses saat riset (DNS).** Jangan jadikan referensi aktif; catat sebagai contoh situs yang perlu pemeliharaan.

## 8. Rekomendasi Konkret untuk Rapi

**Header**
- Logo kiri, navigasi 6 item: Katalog, Paket Acara, Galeri, Instansi, Tentang, FAQ.
- CTA kanan: "Pesan Paket" (primary) + ikon WhatsApp.
- Mobile: logo + menu + tombol WhatsApp.

**Beranda**
1. Hero dua kolom: headline "Cita Rasa Tradisional Sejak 1958", foto produk, CTA "Pesan Paket Acara" + "Lihat Katalog".
2. Trust bar: Sejak 1958 · Tanpa Pengawet · Halal · CV. Toko Rapi.
3. Kategori produk (8 kartu).
4. Paket populer (3 kartu dengan harga mulai).
5. Cerita singkat + timeline.
6. Galeri tampahan/hantaran.
7. Band instansi.
8. Lokasi + jam.
9. Footer.

**Katalog**
- Search + chip kategori.
- Kartu 2/3/4 kolom.
- Badge status.
- Harga teks.
- CTA GrabFood/WhatsApp.

**Paket Acara**
- Stepper tiga langkah.
- Ringkasan sticky.
- Kapasitas dan disclaimer.

**Instansi**
- Blok legalitas, pajak, coverage.
- PDF harga.
- Bukti pengadaan.
- RFQ.

**Galeri**
- Filter Tampahan/Hantaran/Parcel.
- Kartu dengan isi + kisaran harga.
- Lightbox.

## 9. Yang Perlu Diputuskan

1. Pilih arah visual: A, B, C, atau hibrida A+B.
2. Setujui penggunaan foto berwatermark atau tunggu file asli.
3. Tentukan apakah beranda memakai hero foto produk atau suasana toko.
4. Tentukan prioritas CTA: paket acara atau GrabFood.
5. Setujui jumlah item navigasi (rekomendasi 6).

## 10. Catatan Lisensi

Screenshot dan tautan digunakan hanya sebagai referensi internal. Jangan menyalin layout, teks, gambar, atau aset merek lain ke website Rapi. Semua merek milik pemiliknya masing-masing.
