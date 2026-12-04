/**
 * Contoh identitas Toko Roti Rapi untuk referensi.
 *
 * File ini tidak diimpor oleh aplikasi. Nilai di sini berguna sebagai contoh
 * saat mengganti `config/brand.ts` untuk situs dengan identitas serupa.
 */
import { defineBrand } from "@/config/types";

const weekday = { open: "06:30", close: "14:30", closed: false };

export const tokoRotiRapiBrand = defineBrand({
  slug: "toko-roti-rapi",
  name: "Toko Roti Rapi",
  shortName: "Roti Rapi",
  tagline: "Roti dan jajan pasar yang rapi.",
  description:
    "Toko roti dan jajan pasar di Kauman, Semarang, sejak 1958. Melayani pembelian harian, snack box, tampahan, hantaran, dan pesanan instansi.",
  establishedYear: 1958,
  location: {
    city: "Semarang",
    area: "Kauman, Semarang Tengah",
    address: "Jl. Kauman No. 66, Kauman, Semarang Tengah, Semarang 50139",
    mapsUrl: "https://maps.google.com/maps?cid=14359516041965824929",
  },
  logo: {
    src: "/images/logo-roti-rapi-256.webp",
    alt: "Logo Toko Roti Rapi",
  },
  ogImage: "/images/og-default.webp",
  theme: "artisan",
  schemaType: "Bakery",
  features: {
    events: true,
    b2b: true,
    priceList: true,
    gallery: true,
    faq: true,
    seasonal: true,
  },
  heroSlides: [
    {
      image: "/images/hero-roti.webp",
      alt: "Aneka roti dan pastry Toko Roti Rapi",
      label: "Dari dapur Kauman",
      title: "Roti dan jajan pasar",
      text: "Roti sobek, basahan, dan jajan pasar yang disiapkan setiap pagi.",
      href: "/katalog",
      cta: "Lihat katalog",
    },
    {
      image: "/images/slider/roti-sobek.webp",
      alt: "Roti sobek klasik dengan isian krim",
      label: "Roti klasik",
      title: "Roti Sobek Klasik",
      text: "Roti sobek lembut dengan isian krim yang ringan.",
      href: "/katalog?kategori=roti",
      cta: "Lihat roti",
    },
    {
      image: "/images/slider/pastel.webp",
      alt: "Pastel gurih dengan isian",
      label: "Camilan gurih",
      title: "Pastel Gurih",
      text: "Pastel dengan isian gurih untuk camilan dan acara.",
      href: "/katalog?kategori=frozen",
      cta: "Lihat camilan",
    },
    {
      image: "/images/gallery-tampahan.webp",
      alt: "Tampahan jajan pasar dengan aneka kue dan buah",
      label: "Tampahan",
      title: "Tampahan Acara",
      text: "Jajan pasar disusun untuk syukuran, lamaran, dan acara keluarga.",
      href: "/galeri-acara?kategori=tampahan",
      cta: "Lihat tampahan",
    },
  ],
  trustItems: [
    { icon: "clock", label: "Sejak 1958" },
    { icon: "map-pin", label: "Kauman, Semarang" },
    { icon: "building", label: "CV. Toko Rapi" },
    { icon: "wheat", label: "Roti & jajan pasar" },
  ],
  values: [
    {
      icon: "wheat",
      title: "Resep yang dijaga",
      description:
        "Roti dan jajan pasar dibuat dengan resep keluarga yang diwariskan sejak 1958.",
    },
    {
      icon: "leaf",
      title: "Dibuat segar",
      description:
        "Produk dibuat setiap pagi. Stok harian menyesuaikan kebutuhan produksi.",
    },
    {
      icon: "clock",
      title: "Rapi untuk acara",
      description:
        "Snack box, tampahan, dan hantaran disusun rapi untuk acara keluarga maupun instansi.",
    },
  ],
  galleryLabels: {
    TAMPAHAN: "Tampahan",
    HANTARAN: "Hantaran",
    PARCEL: "Parcel",
  },
  packageTypeLabels: {
    SNACK_BOX: "Snack Box",
    NASI_BOX: "Nasi Box",
    TAMPAHAN: "Tampahan",
  },
  defaults: {
    contact: {
      whatsapp: "6285100604013",
      phone: "0243540560",
      email: "rapi_bakery@yahoo.co.id",
    },
    hours: {
      monday: weekday,
      tuesday: weekday,
      wednesday: weekday,
      thursday: weekday,
      friday: weekday,
      saturday: weekday,
      sunday: { open: "06:30", close: "10:00", closed: false },
    },
    links: {
      grabFood:
        "https://food.grab.com/id/id/restaurant/toko-roti-rapi-kauman-delivery/6-C2XFSE5VNNU2A6",
      belaPengadaan: "https://bela.gratisongkir.id/stores/store-634784f15211b",
      instagram: "https://www.instagram.com/tokorotirapi/",
      tiktok: "https://www.tiktok.com/@rapibakery",
      maps: "https://maps.google.com/maps?cid=14359516041965824929",
    },
    legal: {
      entity: "CV. Toko Rapi",
      taxStatus: "PKP mikro",
      address: "Jl. Kauman No. 66, Kauman, Semarang Tengah, Semarang 50139",
    },
    payments: ["CASH", "DEBIT", "QRIS"],
    capacity: { defaultMaxBoxes: 100, confirmed: false },
  },
});
