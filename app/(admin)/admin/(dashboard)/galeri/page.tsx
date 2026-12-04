import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { DeleteGalleryButton } from "@/components/admin/delete-gallery-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { requireFeature } from "@/lib/features";
import { formatRupiah } from "@/lib/format";
import { getAdminGalleries } from "@/lib/queries/admin-galleries";
import { cn } from "@/lib/utils";

import { toggleGalleryActive } from "./actions";

export const metadata = { title: "Galeri" };

export const instant = false;

function priceLabel(min: number | null, max: number | null) {
  if (min !== null && max !== null) {
    return `${formatRupiah(min)} – ${formatRupiah(max)}`;
  }
  if (min !== null) return `Mulai ${formatRupiah(min)}`;
  if (max !== null) return `Sampai ${formatRupiah(max)}`;
  return "—";
}

export default async function AdminGalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  requireFeature("gallery");

  const params = await searchParams;
  const saved = typeof params.saved === "string" ? params.saved : "";
  const items = await getAdminGalleries();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
            Portofolio
          </p>
          <h1 className="text-cocoa mt-2 text-3xl font-semibold">Galeri</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            Kelola foto portofolio beserta kisaran harga dan keterangan isinya.
          </p>
        </div>
        <Link href="/admin/galeri/baru" className={buttonVariants()}>
          <Plus className="size-4" aria-hidden="true" />
          Tambah Item
        </Link>
      </div>

      {saved ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Galeri berhasil {saved}.
        </p>
      ) : null}

      <div className="border-border bg-surface mt-6 overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Foto</th>
                <th className="px-4 py-3 font-semibold">Judul</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Harga</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-muted-foreground px-4 py-12 text-center"
                  >
                    Belum ada item galeri. Tambahkan contoh item terlebih
                    dahulu.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="align-middle">
                    <td className="px-4 py-3">
                      <Image
                        src={item.imageUrl}
                        alt={item.imageAlt ?? item.title}
                        width={64}
                        height={64}
                        className="size-16 rounded-md object-cover"
                        unoptimized
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-cocoa font-semibold">{item.title}</p>
                      {item.caption ? (
                        <p className="text-muted-foreground mt-1 max-w-xs text-xs">
                          {item.caption}
                        </p>
                      ) : null}
                    </td>
                    <td className="text-muted-foreground px-4 py-3">
                      {brand.galleryLabels[item.category] ?? item.category}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {priceLabel(item.priceMin, item.priceMax)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {item.isActive ? (
                          <Badge variant="ready">Aktif</Badge>
                        ) : (
                          <Badge variant="soldout">Nonaktif</Badge>
                        )}
                        {item.isSeasonal ? (
                          <Badge variant="seasonal">Musiman</Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Link
                          href={`/admin/galeri/${item.id}`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "sm" }),
                          )}
                        >
                          Edit
                        </Link>
                        <form action={toggleGalleryActive}>
                          <input type="hidden" name="id" value={item.id} />
                          <input
                            type="hidden"
                            name="next"
                            value={(!item.isActive).toString()}
                          />
                          <button
                            type="submit"
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "sm" }),
                            )}
                          >
                            {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </form>
                        <DeleteGalleryButton id={item.id} title={item.title} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted-foreground mt-3 text-xs">
        {items.length} item ditampilkan.
      </p>
    </div>
  );
}
