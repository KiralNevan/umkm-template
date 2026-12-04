# Panduan Admin — Toko Roti Rapi

Panduan singkat untuk staf toko mengelola konten website.

## Masuk

1. Buka `/admin`.
2. Masukkan email dan password admin.
3. Setelah masuk, dashboard menampilkan produk aktif, inquiry baru, RFQ, dan tanggal penuh.

## Produk

**Menambah produk**

1. Buka **Produk → Tambah Produk**.
2. Isi nama, kategori, deskripsi, harga minimal/maksimal, dan satuan.
3. Isi minimal order dan H- pemesanan.
4. Unggah foto (JPG/PNG/WebP, maksimal 4 MB). Foto otomatis dikompres.
5. Isi alt text yang menjelaskan foto.
6. Centang **Tampilkan sebagai tersedia** jika produk siap dijual.
7. Klik **Tambah produk**.

**Mengubah harga atau status**

- Buka **Produk**, klik **Edit**.
- Untuk menandai habis tanpa membuka form, klik **Tandai habis**.
- Produk tanpa foto sebaiknya tidak dipublikasikan.

## Paket

1. Buka **Paket → Tambah Paket**.
2. Pilih jenis: Snack Box, Nasi Box, atau Tampahan.
3. Isi tier (mis. Ekonomis/Standar/Lengkap) dan harga dasar per dus.
4. Tentukan apakah dus dan air sudah termasuk. Jika tidak, isi harga tambahannya.
5. Isi minimum order, maksimum (opsional), dan H- pemesanan.
6. Centang **Paket aktif** agar muncul di simulator.
7. Kombinasi jenis + tier harus unik.

## Galeri

1. Buka **Galeri → Tambah Item**.
2. Pilih kategori: Tampahan, Hantaran, atau Parcel.
3. Unggah foto dan isi keterangan isi.
4. Isi kisaran harga jika ada.
5. Centang **Item musiman** untuk parcel Lebaran/Natal.
6. Aktifkan agar tampil di website.

## FAQ

1. Buka **FAQ → Tambah FAQ**.
2. Tulis pertanyaan dan jawaban singkat (maksimal 2.000 karakter).
3. Isi kategori opsional, mis. Pemesanan, Pengiriman, Pembayaran.
4. Aktifkan agar tampil di halaman FAQ.

## Kategori

- Buka **Kategori** untuk melihat jumlah produk per kategori.
- **Jadikan musiman** menandai kategori seperti Parcel.
- **Nonaktifkan** menyembunyikan kategori beserta produknya dari publik.

## Pengaturan Situs

- Buka **Pengaturan** untuk mengubah:
  - Kontak & nomor WhatsApp.
  - Jam buka per hari.
  - Tautan GrabFood, Bela Pengadaan, Instagram, TikTok, dan Maps.
  - Mode musiman.
  - Kapasitas default.
  - Legalitas dan metode pembayaran.
- Simpan per bagian; setiap bagian punya tombol sendiri.
- Perubahan kontak dan jam langsung dipakai header/footer publik.
- Jangan mengubah nomor WhatsApp atau alamat tanpa konfirmasi pemilik.

## Inbox Inquiry

1. Buka **Inbox** untuk melihat permintaan dari simulator paket dan formulir instansi.
2. Gunakan pencarian kode/nama/instansi/telepon dan filter status, tipe, serta tanggal acara.
3. Baris berlabel **Perlu tindakan** berarti inquiry baru/dihubungi sudah lebih dari 3 hari.
4. Buka detail untuk melihat data pemesan, paket, jumlah, tanggal, estimasi, dan catatan.
5. Klik **Hubungi via WhatsApp** untuk membuka chat dengan nomor pemesan.
6. Ubah status sesuai alur: Baru → Dihubungi → Ditawar → Dikonfirmasi → Selesai.
7. Status **Dibatalkan** boleh dari status mana pun kecuali Selesai. Status tidak dapat mundur.
8. Catatan internal disimpan terpisah dan tidak terlihat oleh pelanggan.
9. **Ekspor CSV** mengikuti filter yang sedang aktif. File berisi data kontak; simpan hanya di perangkat yang aman.

Estimasi di inbox bukan penawaran final. Konfirmasi isian, ongkir, pajak, dan pembayaran sebelum mengirim penawaran.

## Kalender Kapasitas

1. Buka **Kalender** untuk melihat kuota dan pemakaian per tanggal.
2. Angka `terpakai/kuota` dihitung dari inquiry berstatus Baru sampai Selesai. Inquiry batal membebaskan kuota.
3. Klik tanggal untuk mengubah kuota, menutup tanggal, mengatur cut-off, atau menambah catatan.
4. Kuota `0` berarti tanggal ditutup.
5. Bila kuota diturunkan di bawah pemakaian, data inquiry tidak dihapus; halaman menampilkan peringatan.
6. Kuota default diatur di **Pengaturan → Kapasitas**. Bila belum diatur, simulator tetap menerima permintaan dengan catatan bahwa ketersediaan belum dipastikan.
7. Cut-off memakai waktu Asia/Jakarta. Setelah lewat, tanggal tidak dapat dipesan.
8. Periksa **Dashboard** setiap pagi untuk tanggal yang melebihi kuota atau hampir penuh.

## Daftar Harga Instansi

1. Buka **Harga**.
2. Isi versi (mis. `2026.12`), tanggal berlaku, dan tanggal berakhir bila ada.
3. Klik **Terbitkan PDF**. PDF memuat seluruh produk tersedia dan paket aktif.
4. Hanya satu versi yang aktif. Menerbitkan versi baru menonaktifkan versi sebelumnya.
5. Versi lama tetap tersimpan sebagai arsip dan dapat diunduh admin.
6. Halaman `/instansi` hanya menautkan versi aktif yang belum kedaluwarsa.
7. Periksa peringatan kedaluwarsa; terbitkan versi baru sebelum tanggal berakhir.
8. Jangan menerbitkan PDF sebelum harga, MOQ, H-, dan status pajak dikonfirmasi pemilik.

## Privasi dan Retensi

- Formulir paket dan RFQ mewajibkan centang persetujuan. Waktu dan versi persetujuan disimpan.
- Data inquiry yang sudah Selesai/Dibatalkan dihapus otomatis setelah 12 bulan oleh cron retensi.
- Audit log disimpan 24 bulan.
- Permintaan penghapusan data dari pelanggan: cari kode inquiry di inbox, catat permintaan, lalu hapus melalui developer/DB setelah diverifikasi. Jangan menghapus sebelum identitas pemesan dicocokkan.
- Jangan menyalin data pelanggan ke grup chat atau spreadsheet pribadi.

## Riwayat Perubahan

- Buka **Audit** untuk melihat 100 perubahan terakhir.
- Setiap perubahan produk, paket, galeri, FAQ, kategori, pengaturan, kalender, inquiry, dan daftar harga tercatat.

## Aturan Foto

- Format JPG/PNG/WebP, maksimal 4 MB.
- Gunakan foto asli toko, bukan stok.
- Hindari foto dengan nama pelanggan tanpa izin.
- Isi alt text singkat dan deskriptif.

## Aturan Harga

- Harga di website adalah **kisaran**; harga pasti untuk instansi memakai PDF bertanggal.
- Jangan mengubah harga tanpa konfirmasi pemilik.
- Daftar harga resmi terakhir yang ditemukan: 23/01/2026 — verifikasi keberlakuannya.

## Jika Ada Masalah

- Foto gagal diunggah: pastikan format dan ukuran sesuai.
- Paket gagal disimpan: cek kombinasi jenis + tier.
- Tidak bisa masuk: minta pemilik mereset password admin.
- Error lain: catat kode/waktu dan hubungi developer.
