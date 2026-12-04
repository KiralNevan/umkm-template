import { config } from "dotenv";

import { PrismaPg } from "@prisma/adapter-pg";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { PrismaClient } from "../generated/prisma/client";

const hero = (index: 1 | 2 | 3) => `/brand/hero/hero-${index}.webp`;

export const demoCategories = [
  { name: "Produk", slug: "produk", sortOrder: 1, isSeasonal: false },
  { name: "Kemasan", slug: "kemasan", sortOrder: 2, isSeasonal: false },
  { name: "Acara", slug: "acara", sortOrder: 3, isSeasonal: false },
  { name: "Musiman", slug: "musiman", sortOrder: 4, isSeasonal: true },
] as const;

export const demoProducts = [
  {
    name: "Produk Contoh Satu",
    slug: "produk-contoh-satu",
    categorySlug: "produk",
    description: "Contoh produk pertama untuk mengisi katalog demo.",
    priceMin: 15000,
    priceMax: 25000,
    unit: "pcs",
    minOrder: 1,
    leadTimeDays: 0,
    isFeatured: true,
    sortOrder: 1,
    imageUrl: hero(1),
    imageAlt: "Gambar contoh produk pertama",
  },
  {
    name: "Produk Contoh Dua",
    slug: "produk-contoh-dua",
    categorySlug: "produk",
    description: "Contoh produk kedua dengan harga satuan tetap.",
    priceMin: 30000,
    priceMax: null,
    unit: "pack",
    minOrder: 1,
    leadTimeDays: 0,
    isFeatured: true,
    sortOrder: 2,
    imageUrl: hero(2),
    imageAlt: "Gambar contoh produk kedua",
  },
  {
    name: "Kemasan Hadiah Contoh",
    slug: "kemasan-hadiah-contoh",
    categorySlug: "kemasan",
    description: "Contoh produk kemasan untuk hadiah dan acara.",
    priceMin: 12000,
    priceMax: null,
    unit: "set",
    minOrder: 5,
    leadTimeDays: 1,
    isFeatured: false,
    sortOrder: 3,
    imageUrl: hero(3),
    imageAlt: "Gambar contoh kemasan hadiah",
  },
  {
    name: "Paket Acara Contoh",
    slug: "paket-acara-contoh",
    categorySlug: "acara",
    description: "Contoh paket untuk kebutuhan acara dan pesanan kolektif.",
    priceMin: 75000,
    priceMax: null,
    unit: "paket",
    minOrder: 1,
    leadTimeDays: 2,
    isFeatured: false,
    sortOrder: 4,
    imageUrl: hero(1),
    imageAlt: "Gambar contoh paket acara",
  },
] as const;

export const demoPackages = [
  {
    name: "Paket Snack Box Contoh",
    type: "SNACK_BOX",
    tier: "Contoh",
    basePrice: 25000,
    includesPackaging: true,
    packagingPrice: null,
    includesDrink: true,
    drinkPrice: null,
    minOrder: 20,
    maxOrderQuantity: null,
    leadTimeDays: 2,
    compositionNote: "Contoh isi: camilan gurih, kue, dan air mineral.",
    sortOrder: 1,
  },
  {
    name: "Paket Nasi Box Contoh",
    type: "NASI_BOX",
    tier: "Contoh",
    basePrice: 35000,
    includesPackaging: true,
    packagingPrice: null,
    includesDrink: false,
    drinkPrice: 5000,
    minOrder: 20,
    maxOrderQuantity: null,
    leadTimeDays: 2,
    compositionNote: "Contoh isi: nasi, lauk, sayur, dan buah.",
    sortOrder: 2,
  },
] as const;

export const demoGalleries = [
  {
    title: "Galeri Contoh Tampahan",
    category: "TAMPAHAN",
    imageUrl: hero(2),
    imageAlt: "Gambar contoh tampahan acara",
    caption: "Contoh dokumentasi tampahan untuk acara.",
    isSeasonal: false,
    sortOrder: 1,
  },
  {
    title: "Galeri Contoh Hantaran",
    category: "HANTARAN",
    imageUrl: hero(3),
    imageAlt: "Gambar contoh hantaran acara",
    caption: "Contoh dokumentasi hantaran untuk acara.",
    isSeasonal: false,
    sortOrder: 2,
  },
] as const;

export const demoFaqs = [
  {
    question: "Apakah harga di website sudah final?",
    answer:
      "Harga yang tampil adalah estimasi. Admin akan mengonfirmasi harga, ketersediaan, dan jadwal sebelum pesanan diproses.",
    category: "Harga",
    sortOrder: 1,
  },
  {
    question: "Bagaimana cara memesan untuk acara?",
    answer:
      "Kirim kebutuhan melalui halaman paket atau hubungi admin melalui WhatsApp. Sertakan tanggal, jumlah, dan lokasi acara.",
    category: "Pesanan",
    sortOrder: 2,
  },
] as const;

async function main() {
  const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL atau DIRECT_URL wajib diisi untuk menjalankan seed demo.",
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    const categoryIds = new Map<string, number>();

    for (const category of demoCategories) {
      const row = await prisma.category.upsert({
        where: { slug: category.slug },
        update: {
          name: category.name,
          sortOrder: category.sortOrder,
          isSeasonal: category.isSeasonal,
          isActive: true,
        },
        create: {
          name: category.name,
          slug: category.slug,
          sortOrder: category.sortOrder,
          isSeasonal: category.isSeasonal,
        },
      });
      categoryIds.set(category.slug, row.id);
    }

    for (const product of demoProducts) {
      const categoryId = categoryIds.get(product.categorySlug);
      if (!categoryId) {
        throw new Error(
          `Kategori demo ${product.categorySlug} tidak ditemukan.`,
        );
      }

      const productData = {
        categoryId,
        name: product.name,
        description: product.description,
        priceMin: product.priceMin,
        priceMax: product.priceMax,
        priceNote: null,
        unit: product.unit,
        minOrder: product.minOrder,
        leadTimeDays: product.leadTimeDays,
        taxStatus: "BEBAS_PPN" as const,
        orderType: "READY" as const,
        isAvailable: true,
        isFeatured: product.isFeatured,
        sortOrder: product.sortOrder,
      };

      await prisma.product.upsert({
        where: { slug: product.slug },
        update: {
          ...productData,
          images: {
            deleteMany: {},
            create: [
              {
                url: product.imageUrl,
                altText: product.imageAlt,
                sortOrder: 0,
              },
            ],
          },
        },
        create: {
          ...productData,
          slug: product.slug,
          images: {
            create: [
              {
                url: product.imageUrl,
                altText: product.imageAlt,
                sortOrder: 0,
              },
            ],
          },
        },
      });
    }

    for (const item of demoPackages) {
      const packageData = {
        name: item.name,
        basePrice: item.basePrice,
        includesPackaging: item.includesPackaging,
        packagingPrice: item.packagingPrice,
        includesDrink: item.includesDrink,
        drinkPrice: item.drinkPrice,
        minOrder: item.minOrder,
        maxOrderQuantity: item.maxOrderQuantity,
        leadTimeDays: item.leadTimeDays,
        compositionNote: item.compositionNote,
        isActive: true,
        sortOrder: item.sortOrder,
      };

      await prisma.packageTemplate.upsert({
        where: {
          type_tier: {
            type: item.type,
            tier: item.tier,
          },
        },
        update: packageData,
        create: {
          ...packageData,
          type: item.type,
          tier: item.tier,
        },
      });
    }

    for (const item of demoGalleries) {
      const galleryData = {
        title: item.title,
        category: item.category,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
        caption: item.caption,
        priceMin: null,
        priceMax: null,
        isSeasonal: item.isSeasonal,
        isActive: true,
        sortOrder: item.sortOrder,
      };

      const existing = await prisma.gallery.findFirst({
        where: { title: item.title, category: item.category },
        select: { id: true },
      });

      if (existing) {
        await prisma.gallery.update({
          where: { id: existing.id },
          data: galleryData,
        });
      } else {
        await prisma.gallery.create({ data: galleryData });
      }
    }

    for (const item of demoFaqs) {
      const existing = await prisma.faq.findFirst({
        where: { question: item.question },
        select: { id: true },
      });

      if (existing) {
        await prisma.faq.update({
          where: { id: existing.id },
          data: {
            answer: item.answer,
            category: item.category,
            sortOrder: item.sortOrder,
            isActive: true,
          },
        });
      } else {
        await prisma.faq.create({
          data: {
            question: item.question,
            answer: item.answer,
            category: item.category,
            sortOrder: item.sortOrder,
          },
        });
      }
    }

    console.log(
      `Seed demo selesai. ${demoCategories.length} kategori, ${demoProducts.length} produk, ${demoPackages.length} paket, ${demoGalleries.length} galeri, ${demoFaqs.length} FAQ.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

const isDirectRun =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  config({ path: ".env.local" });
  config();

  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
