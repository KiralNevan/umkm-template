import { GalleryFilter } from "@/components/gallery/gallery-filter";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { PageIntro } from "@/components/layout/page-intro";
import { brand, brandTitle } from "@/lib/brand";
import { requireFeature } from "@/lib/features";
import { getPublicGalleries } from "@/lib/queries/galleries";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: { absolute: brandTitle("Galeri Acara") },
  description: `Contoh ${brand.galleryLabels.TAMPAHAN}, ${brand.galleryLabels.HANTARAN}, dan ${brand.galleryLabels.PARCEL} dari ${brand.name}.`,
  alternates: { canonical: "/galeri-acara" },
};

const categoryMap = {
  tampahan: "TAMPAHAN",
  hantaran: "HANTARAN",
  parcel: "PARCEL",
} as const;

type SearchParams = { kategori?: string };

export default async function GaleriAcaraPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  requireFeature("gallery");

  const params = await searchParams;
  const rawCategory =
    typeof params.kategori === "string" ? params.kategori : "";
  const category = categoryMap[rawCategory as keyof typeof categoryMap];

  const [settings, items] = await Promise.all([
    getSettings(),
    getPublicGalleries(category),
  ]);

  return (
    <>
      <PageIntro
        eyebrow="Galeri acara"
        title={`Galeri ${brand.shortName}.`}
        description={`Contoh ${brand.galleryLabels.TAMPAHAN}, ${brand.galleryLabels.HANTARAN}, dan ${brand.galleryLabels.PARCEL} untuk berbagai acara. Isi dan harga final dikonfirmasi admin.`}
      />

      <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-14">
        <GalleryFilter
          active={category ? rawCategory : undefined}
          labels={brand.galleryLabels}
        />

        <p className="text-muted-foreground border-border mt-6 border-b pb-3 font-sans text-[10px] tracking-[0.12em] uppercase">
          {items.length} item ditampilkan.
        </p>

        <div className="mt-6">
          {items.length > 0 ? (
            <GalleryGrid
              items={items}
              whatsapp={settings.contact.whatsapp}
              labels={brand.galleryLabels}
            />
          ) : (
            <div className="border-border bg-surface border px-5 py-14 text-center">
              <p className="text-cocoa font-display text-2xl">
                Belum ada item di kategori ini.
              </p>
              <p className="text-muted-foreground font-body mx-auto mt-2 max-w-md text-sm">
                Hubungi admin untuk melihat contoh paket atau menanyakan paket
                musiman yang sedang tersedia.
              </p>
              <a
                href={`https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent(
                  `Halo, saya ingin melihat contoh ${brand.galleryLabels.TAMPAHAN}, ${brand.galleryLabels.HANTARAN}, atau ${brand.galleryLabels.PARCEL}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link mt-4 inline-block font-sans text-[10px] font-medium tracking-[0.14em] uppercase underline underline-offset-4"
              >
                Tanya via WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
