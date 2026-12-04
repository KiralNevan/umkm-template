import type { FeatureFlags } from "@/config/types";
import { features } from "@/lib/features";

export type NavItem = { href: string; label: string };

export type AdminNavItem = {
  label: string;
  href: string;
  icon:
    | "dashboard"
    | "products"
    | "packages"
    | "gallery"
    | "faq"
    | "categories"
    | "inbox"
    | "calendar"
    | "price"
    | "audit"
    | "settings";
};

export function adminNavigation(
  input: FeatureFlags,
  inbox: boolean,
): AdminNavItem[] {
  return [
    { label: "Dashboard", href: "/admin", icon: "dashboard" },
    { label: "Produk", href: "/admin/produk", icon: "products" },
    ...(input.events
      ? [{ label: "Paket", href: "/admin/paket", icon: "packages" as const }]
      : []),
    ...(input.gallery
      ? [{ label: "Galeri", href: "/admin/galeri", icon: "gallery" as const }]
      : []),
    ...(input.faq
      ? [{ label: "FAQ", href: "/admin/faq", icon: "faq" as const }]
      : []),
    { label: "Kategori", href: "/admin/kategori", icon: "categories" },
    ...(inbox
      ? [{ label: "Inbox", href: "/admin/inbox", icon: "inbox" as const }]
      : []),
    ...(input.events
      ? [
          {
            label: "Kalender",
            href: "/admin/kalender",
            icon: "calendar" as const,
          },
        ]
      : []),
    ...(input.priceList
      ? [{ label: "Harga", href: "/admin/harga", icon: "price" as const }]
      : []),
    { label: "Audit", href: "/admin/audit", icon: "audit" },
    { label: "Pengaturan", href: "/admin/pengaturan", icon: "settings" },
  ];
}

export function publicNavigation(input: FeatureFlags = features): NavItem[] {
  return [
    { href: "/katalog", label: "Katalog" },
    ...(input.events ? [{ href: "/pesan-paket", label: "Paket Acara" }] : []),
    ...(input.gallery ? [{ href: "/galeri-acara", label: "Galeri" }] : []),
    ...(input.b2b ? [{ href: "/instansi", label: "Instansi" }] : []),
    ...(input.priceList
      ? [{ href: "/daftar-harga", label: "Daftar Harga" }]
      : []),
    { href: "/tentang", label: "Tentang" },
    ...(input.faq ? [{ href: "/faq", label: "FAQ" }] : []),
  ];
}

export function footerNavigation(input: FeatureFlags = features): NavItem[] {
  return [
    ...publicNavigation(input),
    { href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
  ];
}
