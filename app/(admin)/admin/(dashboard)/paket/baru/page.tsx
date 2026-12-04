import Link from "next/link";

import { PackageForm } from "@/components/admin/package-form";
import { brand } from "@/lib/brand";
import { requireFeature } from "@/lib/features";

export const metadata = { title: "Tambah Paket" };

export default function NewPackagePage() {
  requireFeature("events");

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Paket acara
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">Tambah Paket</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Buat tier paket yang akan muncul di simulator. Kombinasi jenis dan tier
        harus unik.
      </p>

      <div className="mt-8">
        <PackageForm typeLabels={brand.packageTypeLabels} />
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
