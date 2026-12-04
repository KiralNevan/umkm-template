import Link from "next/link";
import { notFound } from "next/navigation";

import {
  PackageForm,
  type PackageFormValues,
} from "@/components/admin/package-form";
import { brand } from "@/lib/brand";
import { requireFeature } from "@/lib/features";
import { getPackageForEdit } from "@/lib/queries/admin-packages";

export const metadata = { title: "Edit Paket" };

export const instant = false;

export default async function EditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  requireFeature("events");
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) notFound();

  const pkg = await getPackageForEdit(id);
  if (!pkg) notFound();

  const values: PackageFormValues = {
    id: pkg.id,
    name: pkg.name,
    type: pkg.type,
    tier: pkg.tier,
    basePrice: pkg.basePrice,
    includesPackaging: pkg.includesPackaging,
    packagingPrice: pkg.packagingPrice,
    includesDrink: pkg.includesDrink,
    drinkPrice: pkg.drinkPrice,
    minOrder: pkg.minOrder,
    maxOrderQuantity: pkg.maxOrderQuantity,
    leadTimeDays: pkg.leadTimeDays,
    compositionNote: pkg.compositionNote,
    isActive: pkg.isActive,
    sortOrder: pkg.sortOrder,
  };

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Paket acara
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">Edit Paket</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Perbarui harga, MOQ, H-, atau add-on paket.
      </p>

      <div className="mt-8">
        <PackageForm package={values} typeLabels={brand.packageTypeLabels} />
      </div>

      <Link
        href="/admin/paket"
        className="text-muted-foreground hover:text-cocoa mt-6 inline-block text-sm"
      >
        ← Kembali ke daftar paket
      </Link>
    </div>
  );
}
