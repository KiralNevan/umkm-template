import {
  ArrowUpRight,
  Building2,
  Clock,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import type { TrustIconName } from "@/config/types";
import { PageIntro } from "@/components/layout/page-intro";
import { OpeningStatus } from "@/components/opening-status";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { brand, brandTitle } from "@/lib/brand";
import { getJakartaDayKey } from "@/lib/open-status";
import { DAY_KEYS, getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const metadata = {
  title: { absolute: brandTitle("Tentang Kami") },
  description: brand.description,
  alternates: { canonical: "/tentang" },
};

const valueIcons: Record<TrustIconName, LucideIcon> = {
  wheat: Wheat,
  leaf: Leaf,
  clock: Clock,
  "map-pin": MapPin,
  building: Building2,
  sparkles: Sparkles,
};

const dayLabels: Record<string, string> = {
  monday: "Senin",
  tuesday: "Selasa",
  wednesday: "Rabu",
  thursday: "Kamis",
  friday: "Jumat",
  saturday: "Sabtu",
  sunday: "Minggu",
};

const paymentLabels: Record<string, string> = {
  CASH: "Tunai",
  DEBIT: "Kartu debit",
  QRIS: "QRIS",
};

export default async function TentangPage() {
  await connection();
  const settings = await getSettings();
  const today = getJakartaDayKey();
  const payments = settings.payments
    .map((payment) => paymentLabels[payment])
    .filter(Boolean);

  return (
    <>
      <PageIntro
        eyebrow={
          brand.establishedYear
            ? `Tentang kami · Sejak ${brand.establishedYear}`
            : "Tentang kami"
        }
        title={brand.name}
        description={brand.description}
      >
        <div className="flex flex-wrap gap-2">
          <Link href="/katalog" className={buttonVariants()}>
            Lihat Katalog
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <a
            href={settings.links.maps}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "secondary" })}
          >
            Google Maps
          </a>
        </div>
      </PageIntro>

      <div className="mx-auto max-w-[1440px] px-5 py-10 lg:px-10 lg:py-16">
        <section className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="label-sans text-red">
              {brand.establishedYear
                ? `Sejak ${brand.establishedYear}`
                : brand.shortName}
            </p>
            <p className="text-cocoa font-display mt-5 max-w-3xl text-[clamp(2rem,3.6vw,3.4rem)] leading-[1.02] tracking-[-0.035em]">
              {brand.tagline}
            </p>
            <div className="border-border mt-8 grid gap-6 border-t pt-6 sm:grid-cols-2">
              <p className="text-muted-foreground font-body text-sm leading-relaxed">
                {brand.description}
              </p>
              <p className="text-muted-foreground font-body text-sm leading-relaxed">
                Kami melayani pesanan harian maupun pesanan untuk acara. Detail
                isi, harga, dan ketersediaan dikonfirmasi admin sebelum pesanan
                diproses.
              </p>
            </div>
          </div>

          <aside className="bg-cocoa text-cream lg:col-span-5">
            <div className="flex h-full flex-col justify-between p-6 md:p-8">
              <div>
                <p className="label-sans text-cream/70">Hari ini</p>
                <p className="font-display mt-3 text-4xl leading-none">
                  {dayLabels[today]}
                </p>
                <div className="mt-4">
                  <OpeningStatus hours={settings.hours} onDark />
                </div>
              </div>

              <div className="border-cream/15 mt-10 space-y-4 border-t pt-5">
                <p className="text-cream/80 font-body flex gap-3 text-sm leading-relaxed">
                  <MapPin
                    className="text-cream/70 mt-0.5 size-4 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {settings.legal.address}
                </p>
                <p className="text-cream/80 font-body flex gap-3 text-sm">
                  <Phone
                    className="text-cream/70 mt-0.5 size-4 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {settings.contact.phone}
                </p>
                {!settings.hoursConfirmed ? (
                  <p className="text-cream/65 font-body text-xs">
                    Jam operasional belum dikonfirmasi pemilik. Konfirmasi via
                    WhatsApp.
                  </p>
                ) : null}
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-14 lg:mt-20">
          <p className="label-sans text-red">Nilai kami</p>
          <h2 className="text-cocoa font-display mt-4 text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.02] tracking-[-0.03em]">
            Nilai yang kami pegang.
          </h2>
          <div className="border-border mt-8 grid border-t border-l md:grid-cols-3">
            {brand.values.map(({ icon, title, description }) => {
              const Icon = valueIcons[icon];
              return (
                <div
                  key={title}
                  className="border-border border-r border-b p-6 lg:p-8"
                >
                  <Icon
                    className="text-gold-deep size-5"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <h3 className="text-cocoa font-display mt-6 text-2xl leading-tight">
                    {title}
                  </h3>
                  <p className="text-muted-foreground font-body mt-2 text-sm leading-relaxed">
                    {description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-14 grid gap-6 lg:mt-20 lg:grid-cols-3">
          <div className="border-border bg-surface border p-6">
            <div className="flex items-center gap-2">
              <Clock
                className="text-gold-deep size-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h2 className="text-cocoa font-display text-2xl">Jam buka</h2>
            </div>
            <div className="mt-4 divide-y">
              {DAY_KEYS.map((day) => {
                const value = settings.hours[day];
                return (
                  <div
                    key={day}
                    className={cn(
                      "font-body flex items-center justify-between gap-3 py-2.5 text-sm",
                      day === today && "text-cocoa font-semibold",
                    )}
                  >
                    <span>{dayLabels[day]}</span>
                    <span className="text-muted-foreground">
                      {value.closed
                        ? "Tutup"
                        : `${value.open.replace(":", ".")}–${value.close.replace(":", ".")} WIB`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-border bg-surface border p-6">
            <div className="flex items-center gap-2">
              <MapPin
                className="text-gold-deep size-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h2 className="text-cocoa font-display text-2xl">Lokasi</h2>
            </div>
            <p className="text-muted-foreground font-body mt-4 text-sm leading-relaxed">
              {settings.legal.address}
            </p>
            <a
              href={settings.links.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link mt-4 inline-flex items-center gap-2 font-sans text-[10px] font-medium tracking-[0.14em] uppercase underline underline-offset-4"
            >
              Buka rute
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="border-border bg-surface border p-6">
            <div className="flex items-center gap-2">
              <MessageCircle
                className="text-gold-deep size-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h2 className="text-cocoa font-display text-2xl">Kontak</h2>
            </div>
            <div className="text-muted-foreground font-body mt-4 space-y-2 text-sm">
              <a
                href={`https://wa.me/${settings.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cocoa flex items-center gap-2"
              >
                <MessageCircle className="size-3.5" aria-hidden="true" />
                {settings.contact.whatsapp}
              </a>
              <a
                href={`tel:${settings.contact.phone.replace(/\D/g, "")}`}
                className="hover:text-cocoa flex items-center gap-2"
              >
                <Phone className="size-3.5" aria-hidden="true" />
                {settings.contact.phone}
              </a>
            </div>
            <div className="mt-5">
              <p className="label-sans text-red">Pembayaran</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {payments.map((payment) => (
                  <Badge key={payment}>{payment}</Badge>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
