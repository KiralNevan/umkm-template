import { defineBrand } from "@/config/types";

const weekday = { open: "08:00", close: "20:00", closed: false };

const location = {
  city: "Semarang",
  area: "Kota",
  address: "Alamat contoh — ganti di config/brand.ts",
  mapsUrl: "https://maps.google.com",
};

export const brand = defineBrand({
  slug: "umkm-demo",
  name: "UMKM Demo",
  shortName: "UMKM",
  tagline: "Produk lokal, disiapkan rapi.",
  description:
    "Contoh website profil UMKM dengan katalog produk dan pemesanan acara. Ganti identitas ini di config/brand.ts.",
  establishedYear: 2026,
  location,
  logo: { src: "/brand/logo.webp", alt: "Logo UMKM Demo" },
  ogImage: "/brand/og.webp",
  theme: "artisan",
  schemaType: "LocalBusiness",
  heroSlides: [
    {
      image: "/brand/hero/hero-1.webp",
      alt: "Produk unggulan UMKM Demo",
      label: "Produk lokal",
      title: "Dibuat dekat, disiapkan rapi.",
      text: "Contoh slide pertama. Ganti gambar dan teks di config/brand.ts.",
      href: "/katalog",
      cta: "Lihat katalog",
    },
    {
      image: "/brand/hero/hero-2.webp",
      alt: "Kemasan produk UMKM Demo",
      label: "Kemasan",
      title: "Siap untuk hadiah dan acara.",
      text: "Contoh slide kedua untuk menunjukkan produk lain.",
      href: "/katalog",
      cta: "Lihat produk",
    },
    {
      image: "/brand/hero/hero-3.webp",
      alt: "Suasana produksi UMKM Demo",
      label: "Proses",
      title: "Dikerjakan dengan tangan.",
      text: "Contoh slide ketiga. Gunakan foto asli usaha Anda.",
      href: "/tentang",
      cta: "Tentang kami",
    },
  ],
  trustItems: [
    { icon: "clock", label: "Sejak 2026" },
    { icon: "map-pin", label: "Semarang" },
    { icon: "building", label: "Profil usaha" },
    { icon: "wheat", label: "Katalog produk" },
  ],
  values: [
    {
      icon: "leaf",
      title: "Bahan pilihan",
      description: "Contoh nilai usaha. Ganti dengan cerita brand Anda.",
    },
    {
      icon: "clock",
      title: "Dibuat segar",
      description: "Contoh nilai usaha. Ganti dengan proses produksi Anda.",
    },
    {
      icon: "sparkles",
      title: "Rapi untuk acara",
      description: "Contoh nilai usaha. Ganti dengan layanan Anda.",
    },
  ],
  galleryLabels: {
    TAMPAHAN: "Koleksi",
    HANTARAN: "Acara",
    PARCEL: "Musiman",
  },
  packageTypeLabels: {
    SNACK_BOX: "Paket Box",
    NASI_BOX: "Paket Nasi",
    TAMPAHAN: "Tampahan",
  },
  defaults: {
    contact: {
      whatsapp: "6280000000000",
      phone: "0240000000",
      email: "halo@example.com",
    },
    hours: {
      monday: weekday,
      tuesday: weekday,
      wednesday: weekday,
      thursday: weekday,
      friday: weekday,
      saturday: weekday,
      sunday: weekday,
    },
    links: {
      grabFood: "",
      belaPengadaan: "",
      instagram: "",
      tiktok: "",
      maps: location.mapsUrl,
    },
    legal: {
      entity: "Nama Badan Usaha — ganti di config",
      taxStatus: "Belum diatur",
      address: location.address,
    },
    payments: ["CASH"],
    capacity: { defaultMaxBoxes: 50, confirmed: false },
  },
});
