import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";

import { brand } from "@/lib/brand";
import { features } from "@/lib/features";
import { footerNavigation } from "@/lib/navigation";
import { getSettings, hoursSummary } from "@/lib/settings";

async function currentYear(): Promise<string> {
  "use cache";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
  }).format(new Date());
}

export async function SiteFooter() {
  const settings = await getSettings();
  const navigation = footerNavigation();
  const year = await currentYear();
  const orderCta = features.events
    ? { href: "/pesan-paket", label: "Simulasi Paket" }
    : { href: "/katalog", label: "Lihat Katalog" };
  const areaLabel = `${brand.location.area}, ${brand.location.city}`;

  return (
    <footer className="bg-ink text-cream">
      <div className="mx-auto max-w-[1440px] px-5 pt-14 pb-6 lg:px-10 lg:pt-20">
        <div className="border-cream/20 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <p className="font-sans text-[10px] font-medium tracking-[0.2em] uppercase">
            {brand.name} · {brand.location.city}
          </p>
          <p className="text-cream/55 font-sans text-[10px] tracking-[0.18em] uppercase">
            {settings.legal.entity}
          </p>
        </div>

        <p className="font-display mt-10 max-w-5xl text-[clamp(3.2rem,9vw,8.5rem)] leading-[0.88] tracking-[-0.045em]">
          {brand.shortName},
          <br />
          {brand.establishedYear
            ? `sejak ${brand.establishedYear}.`
            : `${brand.location.city}.`}
        </p>

        <div className="border-cream/15 mt-12 grid gap-10 border-t pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-cream/60 font-sans text-[9px] font-medium tracking-[0.2em] uppercase">
              Jelajahi
            </p>
            <ul className="mt-4 space-y-2 font-sans text-[11px] tracking-[0.12em] uppercase">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream/80 hover:text-cream transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-cream/60 font-sans text-[9px] font-medium tracking-[0.2em] uppercase">
              Pesanan
            </p>
            <p className="text-cream/75 font-body mt-4 text-sm leading-relaxed">
              Pesanan dalam jumlah besar dikonfirmasi admin terlebih dahulu.
              Sampaikan tanggal, jumlah, dan kebutuhan Anda.
            </p>
            <Link
              href={orderCta.href}
              className="text-cream border-cream/40 mt-4 inline-block border-b pb-1 font-sans text-[10px] tracking-[0.18em] uppercase"
            >
              {orderCta.label}
            </Link>
          </div>

          <div>
            <p className="text-cream/60 font-sans text-[9px] font-medium tracking-[0.2em] uppercase">
              Kunjungi
            </p>
            <div className="text-cream/80 font-body mt-4 space-y-3 text-sm">
              <p className="flex gap-2">
                <MapPin className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                <span>{settings.legal.address}</span>
              </p>
              <p className="flex gap-2">
                <Clock className="mt-1 size-3.5 shrink-0" aria-hidden="true" />
                <span>{hoursSummary(settings.hours)}</span>
              </p>
            </div>
          </div>

          <div>
            <p className="text-cream/60 font-sans text-[9px] font-medium tracking-[0.2em] uppercase">
              Hubungi
            </p>
            <div className="text-cream/80 mt-4 space-y-2 font-sans text-[11px] tracking-[0.08em]">
              <a
                href={`https://wa.me/${settings.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cream flex items-center gap-2"
              >
                <MessageCircle className="size-3.5" aria-hidden="true" />
                <span>{settings.contact.whatsapp}</span>
              </a>
              <a
                href={`tel:${settings.contact.phone.replace(/\D/g, "")}`}
                className="hover:text-cream flex items-center gap-2"
              >
                <Phone className="size-3.5" aria-hidden="true" />
                <span>{settings.contact.phone}</span>
              </a>
              <a
                href={`mailto:${settings.contact.email}`}
                className="hover:text-cream mt-1 block break-all"
              >
                {settings.contact.email}
              </a>
              {settings.links.instagram || settings.links.tiktok ? (
                <div className="border-cream/15 mt-4 flex gap-4 border-t pt-3">
                  {settings.links.instagram ? (
                    <a
                      href={settings.links.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-cream"
                    >
                      Instagram
                    </a>
                  ) : null}
                  {settings.links.tiktok ? (
                    <a
                      href={settings.links.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-cream"
                    >
                      TikTok
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="border-cream/15 text-cream/60 mt-12 flex flex-col gap-2 border-t pt-5 font-sans text-[9px] tracking-[0.14em] uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {brand.name}. Semua hak dilindungi.
          </p>
          <div className="flex gap-4">
            <span>{areaLabel}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
