import Link from "next/link";
import { notFound } from "next/navigation";

import {
  GalleryForm,
  type GalleryFormValues,
} from "@/components/admin/gallery-form";
import { brand } from "@/lib/brand";
import { features, requireFeature } from "@/lib/features";
import { getGalleryForEdit } from "@/lib/queries/admin-galleries";

export const metadata = { title: "Edit Galeri" };

export const instant = false;

export default async function EditGalleryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  requireFeature("gallery");

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) notFound();

  const item = await getGalleryForEdit(id);
  if (!item) notFound();

  const values: GalleryFormValues = {
    id: item.id,
    title: item.title,
    category: item.category,
    imageUrl: item.imageUrl,
    caption: item.caption,
    priceMin: item.priceMin,
    priceMax: item.priceMax,
    isSeasonal: item.isSeasonal,
    isActive: item.isActive,
    sortOrder: item.sortOrder,
  };

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Portofolio
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">
        Edit Item Galeri
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Perbarui foto, keterangan, harga, atau status tampil.
      </p>

      <div className="mt-8">
        <GalleryForm
          item={values}
          categoryLabels={brand.galleryLabels}
          seasonalEnabled={features.seasonal}
        />
      </div>

      <Link
        href="/admin/galeri"
        className="text-muted-foreground hover:text-cocoa mt-6 inline-block text-sm"
      >
        ← Kembali ke galeri
      </Link>
    </div>
  );
}
