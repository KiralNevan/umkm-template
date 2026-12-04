import {
  ArrowUpRight,
  Building2,
  Clock,
  Leaf,
  MapPin,
  Sparkles,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import type { TrustIconName } from "@/config/types";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { HeroSlider } from "@/components/home/hero-slider";
import { OpeningStatus } from "@/components/opening-status";
import { ProductGrid } from "@/components/catalog/product-grid";
import { LocalBusinessJsonLd } from "@/components/seo/local-business-json-ld";
import { brand } from "@/lib/brand";
import { features } from "@/lib/features";
import { getPublicGalleries } from "@/lib/queries/galleries";
import { getPublicCategories, getPublicProducts } from "@/lib/queries/products";
import { getSettings, hoursSummary } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const metadata = { alternates: { canonical: "/" } };

const trustIcons: Record<TrustIconName, LucideIcon> = {
  wheat: Wheat,
  leaf: Leaf,
  clock: Clock,
  "map-pin": MapPin,
  building: Building2,
  sparkles: Sparkles,
};

const paymentLabels: Record<string, string> = {
  CASH: "Tunai",
  DEBIT: "Debit",
  QRIS: "QRIS",
};

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="label-sans text-red">{children}</p>;
}

export default async function HomePage() {
  const [settings, products, galleries, categories] = await Promise.all([
    getSettings(),
    getPublicProducts({}),
    getPublicGalleries(),
    getPublicCategories(),
  ]);
  const featured = products.slice(0, 4);
  const galleryItems = galleries.slice(0, 3);
  const categoryItems = categories.slice(0, 8);
  const heroMeta = [
    brand.establishedYear ? `Sejak ${brand.establishedYear}` : null,
    brand.location.area,
    brand.location.city,
  ]
    .filter(Boolean)
    .join(" · ");
  const showEventBand = features.events || features.b2b;
  const bandAudience = [
    features.events ? "acara" : null,
    features.b2b ? "instansi" : null,
  ]
    .filter(Boolean)
    .join(" & ");
  const bandLabel = `Untuk ${bandAudience}`;
  const bandDescription = [
    features.events
      ? "Paket konsumsi dan hadiah untuk rapat, seminar, dan syukuran."
      : null,
    features.b2b ? "Pengadaan rutin untuk kantor dan instansi." : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <LocalBusinessJsonLd />

      <section className="bg-ink text-cream relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 hidden grid-cols-6 opacity-[0.08] lg:grid"
          aria-hidden="true"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <span
              key={index}
              className="border-cream/60 border-r last:border-r-0"
            />
          ))}
        </div>

        <div className="relative mx-auto grid max-w-[1440px] lg:grid-cols-12">
          <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:col-span-6 lg:px-10 lg:py-24">
            <p className="label-sans text-gold">{heroMeta}</p>
            <h1 className="font-display text-cream mt-6 max-w-2xl text-[clamp(3.1rem,6.2vw,6.2rem)] leading-[0.92] tracking-[-0.045em]">
              {brand.tagline}
            </h1>
            <p className="text-cream/65 font-body mt-6 max-w-md text-base leading-relaxed md:text-lg">
              {brand.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {features.events ? (
                <Link
                  href="/pesan-paket"
                  className="cut-corners bg-cream text-ink hover:bg-sand focus-visible:outline-cream inline-flex min-h-12 items-center gap-3 px-6 font-sans text-[11px] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  Pesan Paket Acara
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
              <Link
                href="/katalog"
                className={cn(
                  "inline-flex min-h-12 items-center gap-3 px-6 font-sans text-[11px] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                  features.events
                    ? "border-cream/40 text-cream hover:bg-cream hover:text-ink focus-visible:outline-cream border"
                    : "cut-corners bg-cream text-ink hover:bg-sand focus-visible:outline-cream",
                )}
              >
                Lihat Katalog
              </Link>
            </div>

            <p className="text-cream/60 mt-5 max-w-sm font-sans text-[10px] leading-relaxed tracking-[0.08em] uppercase">
              Ketersediaan dan harga final dikonfirmasi admin melalui WhatsApp.
            </p>
          </div>

          <div className="relative min-h-[360px] sm:min-h-[480px] lg:col-span-6 lg:min-h-[680px]">
            <HeroSlider slides={brand.heroSlides} brandName={brand.name} />
            <p className="vertical-label text-cream/55 pointer-events-none absolute top-8 right-5 z-10 hidden lg:block">
              {brand.location.area} · {brand.location.city}
            </p>
          </div>
        </div>
      </section>

      {brand.trustItems.length > 0 ? (
        <section className="border-border bg-cream border-b">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 px-5 sm:grid-cols-4 lg:px-10">
            {brand.trustItems.map(({ icon, label }) => {
              const Icon = trustIcons[icon];
              return (
                <div
                  key={label}
                  className="border-border flex min-w-0 items-center gap-3 border-b py-5 pr-3 sm:border-b-0 sm:border-l sm:px-5 sm:first:border-l-0"
                >
                  <Icon
                    className="text-gold-deep size-3.5 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span className="text-cocoa font-sans text-[9px] leading-tight font-medium tracking-[0.14em] uppercase sm:text-[10px]">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {categoryItems.length > 0 ? (
        <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <SectionLabel>Katalog</SectionLabel>
            <h2 className="text-cocoa font-display mt-4 text-[clamp(2.2rem,4vw,3.8rem)] leading-[1] tracking-[-0.035em]">
              Kategori produk.
            </h2>
            <p className="text-muted-foreground font-body mx-auto mt-4 max-w-lg text-base leading-relaxed">
              Lihat produk dan harga per kategori.
            </p>
          </div>

          <div className="border-border mt-12 grid border-t border-l sm:grid-cols-2 lg:grid-cols-4">
            {categoryItems.map((category) => (
              <Link
                key={category.id}
                href={`/katalog?kategori=${category.slug}`}
                className="group border-border hover:bg-cream relative flex min-h-56 flex-col border-r border-b p-6 transition-colors lg:p-7"
              >
                <ArrowUpRight
                  className="text-muted-foreground group-hover:text-red ml-auto size-4 transition-colors"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h3 className="text-cocoa font-display mt-14 text-2xl leading-tight tracking-[-0.02em] lg:text-[1.7rem]">
                  {category.name}
                </h3>
                <p className="text-muted-foreground font-body mt-2 max-w-[26ch] text-sm leading-relaxed">
                  Lihat produk dan harga
                </p>
                <span className="label-sans text-red mt-auto inline-flex items-center gap-2 pt-5">
                  Lihat
                  <span className="bg-red h-px w-5 transition-all group-hover:w-8" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {featured.length > 0 ? (
        <section className="border-border bg-cream border-y">
          <div className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <SectionLabel>Produk pilihan</SectionLabel>
                <h2 className="text-cocoa font-display mt-4 text-[clamp(2.2rem,4vw,3.8rem)] leading-[1] tracking-[-0.035em]">
                  Pilihan yang sering dicari.
                </h2>
              </div>
              <Link
                href="/katalog"
                className="text-cocoa hover:text-red border-cocoa/30 hover:border-red border-b pb-1 font-sans text-[10px] font-medium tracking-[0.18em] uppercase transition-colors"
              >
                Lihat semua katalog
              </Link>
            </div>
            <div className="mt-10">
              <ProductGrid
                products={featured}
                grabFoodUrl={settings.links.grabFood}
                whatsapp={settings.contact.whatsapp}
              />
            </div>
          </div>
        </section>
      ) : null}

      {features.gallery && galleryItems.length > 0 ? (
        <section className="mx-auto max-w-[1440px] px-5 py-16 lg:px-10 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <SectionLabel>Contoh acara</SectionLabel>
              <h2 className="text-cocoa font-display mt-4 text-[clamp(2.2rem,4vw,3.8rem)] leading-[1] tracking-[-0.035em]">
                Contoh acara dan koleksi.
              </h2>
            </div>
            <Link
              href="/galeri-acara"
              className="text-cocoa hover:text-red border-cocoa/30 hover:border-red border-b pb-1 font-sans text-[10px] font-medium tracking-[0.18em] uppercase transition-colors"
            >
              Buka galeri
            </Link>
          </div>
          <div className="mt-10">
            <GalleryGrid
              items={galleryItems}
              whatsapp={settings.contact.whatsapp}
              labels={brand.galleryLabels}
            />
          </div>
        </section>
      ) : null}

      <section className="bg-cocoa text-cream">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 lg:grid-cols-12 lg:px-10 lg:py-24">
          <div className="lg:col-span-7">
            <p className="label-sans text-cream/70">Kunjungi</p>
            <h2 className="font-display mt-4 max-w-2xl text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.95] tracking-[-0.04em]">
              Mampir ke {brand.location.area}.
            </h2>
            <p className="text-cream/70 font-body mt-6 flex max-w-md gap-3 text-base leading-relaxed">
              <MapPin
                className="text-cream/70 mt-1 size-4 shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              {settings.legal.address}
            </p>

            <div className="border-cream/15 mt-8 grid gap-6 border-t pt-6 sm:grid-cols-2">
              <div>
                <p className="label-sans text-cream/65">Jam operasional</p>
                <p className="font-body mt-2 text-sm">
                  {hoursSummary(settings.hours)}
                </p>
                <div className="mt-2">
                  <OpeningStatus hours={settings.hours} onDark />
                </div>
              </div>
              <div>
                <p className="label-sans text-cream/65">Pembayaran</p>
                <p className="font-body mt-2 text-sm">
                  {settings.payments
                    .map((payment) => paymentLabels[payment] ?? payment)
                    .join(" · ")}
                </p>
                <p className="text-cream/65 font-body mt-2 text-xs">
                  Jam dapat berubah; konfirmasi via WhatsApp.
                </p>
              </div>
            </div>

            <a
              href={settings.links.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="border-cream/40 text-cream hover:bg-cream hover:text-cocoa focus-visible:outline-cream mt-8 inline-flex min-h-11 items-center gap-3 border px-5 font-sans text-[10px] font-medium tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Buka rute di Google Maps
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="border-cream/15 flex flex-col justify-between gap-10 border-t pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <p className="vertical-label text-cream/65 hidden lg:block">
              {brand.values.map((value) => value.title).join(" · ")}
            </p>
            <div>
              <p className="font-display text-cream/10 text-[clamp(5rem,12vw,10rem)] leading-[0.8]">
                {brand.establishedYear ?? brand.shortName}
              </p>
              <p className="label-sans text-cream/65 mt-6">
                {settings.legal.entity} · {brand.location.city}
              </p>
            </div>
          </div>
        </div>
      </section>

      {showEventBand ? (
        <section className="bg-red text-cream">
          <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-14 lg:grid-cols-12 lg:items-end lg:px-10 lg:py-16">
            <div className="lg:col-span-3">
              <p className="label-sans text-cream">{bandLabel}</p>
            </div>
            <div className="lg:col-span-6">
              <h2 className="font-display text-[clamp(2rem,4vw,3.6rem)] leading-[1] tracking-[-0.035em]">
                Pesanan besar, tetap rapi dan tepat waktu.
              </h2>
              <p className="text-cream font-body mt-4 max-w-xl text-sm leading-relaxed md:text-base">
                {bandDescription}
              </p>
            </div>
            <div className="flex flex-col gap-2 lg:col-span-3">
              {features.events ? (
                <Link
                  href="/pesan-paket"
                  className="border-cream/50 text-cream hover:bg-cream hover:text-red focus-visible:outline-cream inline-flex min-h-11 items-center justify-between gap-3 border px-4 font-sans text-[10px] font-medium tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  Simulasi Paket
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
              {features.b2b ? (
                <Link
                  href="/instansi"
                  className="border-cream/50 text-cream hover:bg-cream hover:text-red focus-visible:outline-cream inline-flex min-h-11 items-center justify-between gap-3 border px-4 font-sans text-[10px] font-medium tracking-[0.16em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  Layanan Instansi
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
