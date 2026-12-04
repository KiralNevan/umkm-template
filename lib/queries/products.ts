import type { Prisma } from "@/generated/prisma/client";
import { cacheTag } from "next/cache";

import { getDb } from "@/lib/db";
import { features } from "@/lib/features";
import { getSettings } from "@/lib/settings";

export type PublicCategory = {
  id: number;
  name: string;
  slug: string;
  isSeasonal: boolean;
};

export type PublicProduct = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  priceMin: number;
  priceMax: number | null;
  priceNote: string | null;
  unit: string;
  orderType: "READY" | "PO";
  isAvailable: boolean;
  isFeatured: boolean;
  category: { name: string; slug: string };
  image: { url: string; altText: string } | null;
};

export async function getPublicCategories(): Promise<PublicCategory[]> {
  "use cache";
  cacheTag("categories");
  cacheTag("settings");

  const settings = await getSettings();
  try {
    const categories = await getDb().category.findMany({
      where: {
        isActive: true,
        ...(features.seasonal && settings.seasonal.active
          ? {}
          : { isSeasonal: false }),
      },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, isSeasonal: true },
    });
    return categories;
  } catch {
    return [];
  }
}

export async function getPublicProducts(filters: {
  category?: string;
  q?: string;
}): Promise<PublicProduct[]> {
  "use cache";
  cacheTag("products");
  cacheTag("categories");
  cacheTag("settings");

  const categories = await getPublicCategories();
  if (filters.category) {
    const selected = categories.find(
      (category) => category.slug === filters.category,
    );
    if (!selected) return [];
  }

  const where: Prisma.ProductWhereInput = {
    categoryId: { in: categories.map((category) => category.id) },
    images: { some: {} },
  };

  if (filters.category) {
    where.category = { slug: filters.category };
  }

  if (filters.q?.trim()) {
    where.name = {
      contains: filters.q.trim(),
      mode: "insensitive",
    };
  }

  const products = await getDb()
    .product.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
    })
    .catch(() => []);

  return products.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    priceMin: product.priceMin,
    priceMax: product.priceMax,
    priceNote: product.priceNote,
    unit: product.unit,
    orderType: product.orderType,
    isAvailable: product.isAvailable,
    isFeatured: product.isFeatured,
    category: product.category,
    image: product.images[0]
      ? {
          url: product.images[0].url,
          altText: product.images[0].altText,
        }
      : null,
  }));
}
