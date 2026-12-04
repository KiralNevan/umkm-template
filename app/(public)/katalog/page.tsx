import Link from "next/link";

import { CatalogEmpty } from "@/components/catalog/catalog-empty";
import { CategoryChips } from "@/components/catalog/category-chips";
import { ProductGrid } from "@/components/catalog/product-grid";
import { PageIntro } from "@/components/layout/page-intro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { brand, brandTitle } from "@/lib/brand";
import { features } from "@/lib/features";
import { getPublicCategories, getPublicProducts } from "@/lib/queries/products";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: { absolute: brandTitle("Katalog") },
  description: `Katalog produk ${brand.name}.`,
  alternates: { canonical: "/katalog" },
};

type SearchParams = {
  kategori?: string;
  q?: string;
};

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const category =
    typeof params.kategori === "string" ? params.kategori : undefined;
  const q = typeof params.q === "string" ? params.q : "";

  const [settings, categories, products] = await Promise.all([
    getSettings(),
    getPublicCategories(),
    getPublicProducts({ category, q }),
  ]);

  const activeCategory = categories.find((item) => item.slug === category);
  const hasFilter = Boolean(category || q);

  return (
    <>
      <PageIntro
        eyebrow="Katalog"
        title={`Katalog ${brand.name}.`}
        description={`Produk pilihan ${brand.name}. Stok dan ketersediaan final dikonfirmasi admin.`}
      />

      <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
        <div className="flex flex-col gap-4">
          <form
            method="get"
            action="/katalog"
            className="flex flex-col gap-2 sm:flex-row"
          >
            {category ? (
              <input type="hidden" name="kategori" value={category} />
            ) : null}
            <Input
              name="q"
              defaultValue={q}
              placeholder="Cari produk…"
              aria-label="Cari produk"
              className="sm:max-w-md"
            />
            <Button type="submit" variant="secondary">
              Cari
            </Button>
            {hasFilter ? (
              <Link
                href="/katalog"
                className="text-muted-foreground hover:text-cocoa inline-flex min-h-11 items-center px-2 font-sans text-[10px] tracking-[0.12em] uppercase"
              >
                Hapus filter
              </Link>
            ) : null}
          </form>

          <CategoryChips categories={categories} active={category} q={q} />
        </div>

        <div className="border-border mt-8 flex flex-wrap items-baseline justify-between gap-2 border-b pb-3">
          <p className="text-muted-foreground font-sans text-[10px] tracking-[0.12em] uppercase">
            {products.length} produk
            {activeCategory ? ` di ${activeCategory.name}` : ""}
            {q ? ` untuk “${q}”` : ""}
          </p>
          {activeCategory?.isSeasonal ? (
            <span className="text-red label-sans">Kategori musiman</span>
          ) : null}
        </div>

        <div className="mt-6">
          {products.length > 0 ? (
            <ProductGrid
              products={products}
              grabFoodUrl={settings.links.grabFood}
              whatsapp={settings.contact.whatsapp}
            />
          ) : (
            <CatalogEmpty
              whatsapp={settings.contact.whatsapp}
              hasFilter={hasFilter}
            />
          )}
        </div>

        {features.events || settings.links.grabFood ? (
          <p className="text-muted-foreground border-border font-body mt-10 border-t pt-4 text-xs leading-relaxed">
            {features.events ? (
              <>
                Untuk pesanan besar atau paket acara, gunakan{" "}
                <Link
                  href="/pesan-paket"
                  className="text-link font-semibold underline underline-offset-2"
                >
                  simulator paket
                </Link>
                .{" "}
              </>
            ) : null}
            {settings.links.grabFood
              ? "Harga GrabFood dapat berbeda dari harga toko."
              : null}
          </p>
        ) : null}
      </div>
    </>
  );
}
