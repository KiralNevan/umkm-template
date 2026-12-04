import { PageIntro } from "@/components/layout/page-intro";
import { buttonVariants } from "@/components/ui/button";
import { brand, brandTitle } from "@/lib/brand";
import { requireFeature } from "@/lib/features";
import { formatDateId } from "@/lib/format";
import { getActivePriceList } from "@/lib/queries/price-lists";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: { absolute: brandTitle("Daftar Harga") },
  description: `Daftar harga resmi ${brand.name}.`,
  alternates: { canonical: "/daftar-harga" },
};

export default async function PriceListPage() {
  requireFeature("priceList");

  const [priceList, settings] = await Promise.all([
    getActivePriceList().catch(() => null),
    getSettings(),
  ]);

  const active = priceList && !priceList.expired ? priceList : null;

  return (
    <>
      <PageIntro
        eyebrow="Daftar harga"
        title="Harga produk dan layanan."
        description={`Daftar harga resmi ${brand.name}. Harga dapat berubah; konfirmasi ketersediaan melalui admin.`}
      />
      <div className="mx-auto max-w-4xl px-5 py-10 lg:py-14">
        {active ? (
          <div className="border-border bg-surface border p-6">
            <p className="label-sans text-red">Versi {active.version}</p>
            <p className="text-muted-foreground font-body mt-2 text-sm">
              Berlaku sejak {formatDateId(active.validFrom)}.
            </p>
            <a
              href={`/api/price-list/${active.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonVariants()} mt-5`}
            >
              Unduh PDF
            </a>
          </div>
        ) : (
          <div className="border-border bg-surface border p-6">
            <p className="font-display text-2xl">
              Daftar harga sedang diperbarui.
            </p>
            <p className="text-muted-foreground font-body mt-2 text-sm">
              Hubungi admin untuk harga terbaru.
            </p>
            <a
              href={`https://wa.me/${settings.contact.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonVariants({ variant: "wa" })} mt-5`}
            >
              Hubungi admin
            </a>
          </div>
        )}
      </div>
    </>
  );
}
