import { Menu, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { features } from "@/lib/features";
import { publicNavigation } from "@/lib/navigation";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const settings = await getSettings();
  const navigation = publicNavigation();
  const primaryCta = features.events
    ? { href: "/pesan-paket", label: "Pesan Paket" }
    : { href: "/katalog", label: "Lihat Katalog" };
  const brandMeta = [
    brand.establishedYear ? `Sejak ${brand.establishedYear}` : null,
    brand.location.area,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="border-border bg-cream/95 sticky top-0 z-50 border-b backdrop-blur">
      {features.seasonal && settings.seasonal.active ? (
        <div className="bg-red text-cream px-5 py-2 text-center font-sans text-[10px] font-medium tracking-[0.18em] uppercase">
          <span className="font-semibold">{settings.seasonal.label}</span>
          {settings.seasonal.note ? ` — ${settings.seasonal.note}` : null}{" "}
          <Link href="/katalog" className="underline underline-offset-4">
            Lihat katalog
          </Link>
        </div>
      ) : null}

      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-5 px-5 lg:px-10">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Image
            src={brand.logo.src}
            alt={brand.logo.alt}
            width={36}
            height={36}
            className="size-9 shrink-0 rounded-full"
            priority
          />
          <span className="min-w-0">
            <span className="text-cocoa block truncate font-sans text-[13px] leading-none font-medium tracking-[0.18em] uppercase sm:text-[15px]">
              {brand.name}
            </span>
            <span className="text-muted-foreground mt-1.5 block font-sans text-[9px] leading-none tracking-[0.22em] uppercase">
              {brandMeta}
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Navigasi utama"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-cocoa hover:text-red font-sans text-[10px] font-medium tracking-[0.18em] uppercase transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={primaryCta.href}
            className={cn(
              buttonVariants({ size: "sm" }),
              "hidden sm:inline-flex",
            )}
          >
            {primaryCta.label}
          </Link>
          <a
            href={`https://wa.me/${settings.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "secondary", size: "icon" }),
            )}
            aria-label="Hubungi via WhatsApp"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
          </a>

          <details className="group relative lg:hidden">
            <summary className="border-control-border text-cocoa flex h-11 w-11 cursor-pointer list-none items-center justify-center border [&::-webkit-details-marker]:hidden">
              <Menu className="size-5" aria-hidden="true" />
              <span className="sr-only">Buka menu</span>
            </summary>
            <div className="border-border bg-cream absolute top-[calc(100%+14px)] right-0 w-[min(88vw,320px)] border p-5 shadow-none">
              <nav aria-label="Navigasi seluler">
                {navigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="border-border text-cocoa hover:text-red font-display block border-b py-3 text-xl last:border-b-0"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <Link
                href={primaryCta.href}
                className={cn(buttonVariants(), "mt-4 w-full")}
              >
                {primaryCta.label}
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
