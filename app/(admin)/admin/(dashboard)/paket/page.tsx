import { Plus } from "lucide-react";
import Link from "next/link";

import { DeletePackageButton } from "@/components/admin/delete-package-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { requireFeature } from "@/lib/features";
import { formatRupiah } from "@/lib/format";
import { getAdminPackages } from "@/lib/queries/admin-packages";
import { cn } from "@/lib/utils";

import { togglePackageActive } from "./actions";

export const metadata = { title: "Paket" };

export const instant = false;

export default async function AdminPackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  requireFeature("events");
  const params = await searchParams;
  const saved = typeof params.saved === "string" ? params.saved : "";
  const packages = await getAdminPackages();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
            Paket acara
          </p>
          <h1 className="text-cocoa mt-2 text-3xl font-semibold">Paket</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            Kelola tier paket acara. Harga dan aturan di sini dipakai simulator
            paket.
          </p>
        </div>
        <Link href="/admin/paket/baru" className={buttonVariants()}>
          <Plus className="size-4" aria-hidden="true" />
          Tambah Paket
        </Link>
      </div>

      {saved ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Paket berhasil {saved}.
        </p>
      ) : null}

      <div className="border-border bg-surface mt-6 overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Paket</th>
                <th className="px-4 py-3 font-semibold">Jenis</th>
                <th className="px-4 py-3 font-semibold">Harga dasar</th>
                <th className="px-4 py-3 font-semibold">MOQ / H-</th>
                <th className="px-4 py-3 font-semibold">Add-on</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {packages.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-muted-foreground px-4 py-12 text-center"
                  >
                    Belum ada paket. Tambahkan tier pertama untuk simulator.
                  </td>
                </tr>
              ) : (
                packages.map((pkg) => (
                  <tr key={pkg.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="text-cocoa font-semibold">{pkg.name}</p>
                      <p className="text-muted-foreground text-xs">
                        Tier: {pkg.tier}
                      </p>
                      {pkg.compositionNote ? (
                        <p className="text-muted-foreground mt-1 max-w-xs text-xs">
                          {pkg.compositionNote}
                        </p>
                      ) : null}
                    </td>
                    <td className="text-muted-foreground px-4 py-3">
                      {brand.packageTypeLabels[pkg.type]}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatRupiah(pkg.basePrice)}
                      <span className="text-muted-foreground block text-xs">
                        per dus
                      </span>
                    </td>
                    <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">
                      Min {pkg.minOrder} dus
                      <span className="block text-xs">
                        H-{pkg.leadTimeDays}
                        {pkg.maxOrderQuantity
                          ? ` · maks ${pkg.maxOrderQuantity}`
                          : ""}
                      </span>
                    </td>
                    <td className="text-muted-foreground px-4 py-3 text-xs">
                      <p>
                        Kemasan:{" "}
                        {pkg.includesPackaging
                          ? "termasuk"
                          : formatRupiah(pkg.packagingPrice ?? 0)}
                      </p>
                      <p>
                        Air:{" "}
                        {pkg.includesDrink
                          ? "termasuk"
                          : formatRupiah(pkg.drinkPrice ?? 0)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {pkg.isActive ? (
                        <Badge variant="ready">Aktif</Badge>
                      ) : (
                        <Badge variant="soldout">Nonaktif</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Link
                          href={`/admin/paket/${pkg.id}`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "sm" }),
                          )}
                        >
                          Edit
                        </Link>
                        <form action={togglePackageActive}>
                          <input type="hidden" name="id" value={pkg.id} />
                          <input
                            type="hidden"
                            name="next"
                            value={(!pkg.isActive).toString()}
                          />
                          <button
                            type="submit"
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "sm" }),
                            )}
                          >
                            {pkg.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </form>
                        <DeletePackageButton id={pkg.id} name={pkg.name} />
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
        {packages.length} paket ditampilkan.
      </p>
    </div>
  );
}
