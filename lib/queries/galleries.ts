import { cacheTag } from "next/cache";

import { getDb } from "@/lib/db";
import { features } from "@/lib/features";
import { getSettings } from "@/lib/settings";

export type PublicGalleryCategory = "TAMPAHAN" | "HANTARAN" | "PARCEL";

export type PublicGalleryItem = {
  id: number;
  title: string;
  category: PublicGalleryCategory;
  imageUrl: string;
  imageAlt: string | null;
  caption: string | null;
  priceMin: number | null;
  priceMax: number | null;
  isSeasonal: boolean;
};

const allowedCategories: PublicGalleryCategory[] = [
  "TAMPAHAN",
  "HANTARAN",
  "PARCEL",
];

export async function getPublicGalleries(
  category?: PublicGalleryCategory,
): Promise<PublicGalleryItem[]> {
  "use cache";
  cacheTag("galleries");
  cacheTag("settings");

  const settings = await getSettings();
  const items = await getDb()
    .gallery.findMany({
      where: {
        isActive: true,
        ...(features.seasonal && settings.seasonal.active
          ? {}
          : { isSeasonal: false }),
        ...(category ? { category } : {}),
      },
      orderBy: [
        { category: "asc" },
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
      select: {
        id: true,
        title: true,
        category: true,
        imageUrl: true,
        imageAlt: true,
        caption: true,
        priceMin: true,
        priceMax: true,
        isSeasonal: true,
      },
    })
    .catch(() => []);

  return items.filter((item) =>
    allowedCategories.includes(item.category as PublicGalleryCategory),
  ) as PublicGalleryItem[];
}
