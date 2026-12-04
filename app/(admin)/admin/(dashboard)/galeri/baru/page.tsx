import Link from "next/link";

import { GalleryForm } from "@/components/admin/gallery-form";
import { brand } from "@/lib/brand";
import { features, requireFeature } from "@/lib/features";

export const metadata = { title: "Tambah Galeri" };

export default function NewGalleryPage() {
  requireFeature("gallery");

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Portofolio
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">
        Tambah Item Galeri
      </h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Unggah foto portofolio. Isi keterangan dan kisaran harga agar calon
        pemesan tahu apa yang didapat.
      </p>

      <div className="mt-8">
        <GalleryForm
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
