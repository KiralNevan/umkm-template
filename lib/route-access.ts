import type { FeatureFlags } from "@/config/types";

type RouteAccessRule = {
  prefix: string;
  isAllowed: (flags: FeatureFlags) => boolean;
};

const optionalRoutes: readonly RouteAccessRule[] = [
  { prefix: "/pesan-paket", isAllowed: (flags) => flags.events },
  { prefix: "/instansi", isAllowed: (flags) => flags.b2b },
  { prefix: "/daftar-harga", isAllowed: (flags) => flags.priceList },
  { prefix: "/galeri-acara", isAllowed: (flags) => flags.gallery },
  { prefix: "/faq", isAllowed: (flags) => flags.faq },
  { prefix: "/api/price-list", isAllowed: (flags) => flags.priceList },
  { prefix: "/admin/paket", isAllowed: (flags) => flags.events },
  { prefix: "/admin/kalender", isAllowed: (flags) => flags.events },
  { prefix: "/admin/harga", isAllowed: (flags) => flags.priceList },
  { prefix: "/admin/inbox", isAllowed: (flags) => flags.events || flags.b2b },
  { prefix: "/admin/galeri", isAllowed: (flags) => flags.gallery },
  { prefix: "/admin/faq", isAllowed: (flags) => flags.faq },
];

export function isPathAllowed(pathname: string, flags: FeatureFlags): boolean {
  const route = optionalRoutes.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  return route ? route.isAllowed(flags) : true;
}
