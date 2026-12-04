import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function CatalogEmpty({
  whatsapp,
  hasFilter,
}: {
  whatsapp: string;
  hasFilter: boolean;
}) {
  return (
    <div className="border-border bg-surface border px-5 py-14 text-center">
      <p className="text-cocoa font-display text-2xl">
        {hasFilter ? "Belum ada produk yang cocok." : "Katalog segera hadir."}
      </p>
      <p className="text-muted-foreground font-body mx-auto mt-2 max-w-md text-sm">
        {hasFilter
          ? "Coba hapus filter atau gunakan kata kunci lain. Admin juga bisa membantu mencarikan produk yang tersedia."
          : "Produk sedang disiapkan. Sementara itu, hubungi admin untuk ketersediaan hari ini."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {hasFilter ? (
          <Link
            href="/katalog"
            className={buttonVariants({ variant: "secondary" })}
          >
            Lihat semua produk
          </Link>
        ) : null}
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
            "Halo, saya ingin menanyakan ketersediaan produk.",
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "wa" })}
        >
          Tanya via WhatsApp
        </a>
      </div>
    </div>
  );
}
