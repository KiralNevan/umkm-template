import { describe, expect, it } from "vitest";

import type { FeatureFlags } from "@/config/types";
import { isPathAllowed } from "@/lib/route-access";

const allOff: FeatureFlags = {
  events: false,
  b2b: false,
  priceList: false,
  gallery: false,
  faq: false,
  seasonal: false,
};

const allOn: FeatureFlags = {
  events: true,
  b2b: true,
  priceList: true,
  gallery: true,
  faq: true,
  seasonal: true,
};

function withFlags(overrides: Partial<FeatureFlags>): FeatureFlags {
  return { ...allOff, ...overrides };
}

const gatedPublicRoutes = [
  "/pesan-paket",
  "/instansi",
  "/daftar-harga",
  "/galeri-acara",
  "/faq",
];

const gatedAdminRoutes = [
  "/admin/paket",
  "/admin/kalender",
  "/admin/harga",
  "/admin/inbox",
  "/admin/galeri",
  "/admin/faq",
];

describe("isPathAllowed", () => {
  it("blocks every optional route when all flags are off", () => {
    for (const pathname of [
      ...gatedPublicRoutes,
      ...gatedAdminRoutes,
      "/api/price-list/2",
    ]) {
      expect(isPathAllowed(pathname, allOff), pathname).toBe(false);
    }
  });

  it("allows core routes when all flags are off", () => {
    for (const pathname of [
      "/",
      "/katalog",
      "/tentang",
      "/kebijakan-privasi",
      "/admin",
      "/admin/produk",
      "/api/health",
    ]) {
      expect(isPathAllowed(pathname, allOff), pathname).toBe(true);
    }
  });

  it("allows every optional route when all flags are on", () => {
    for (const pathname of [
      ...gatedPublicRoutes,
      ...gatedAdminRoutes,
      "/api/price-list/2",
    ]) {
      expect(isPathAllowed(pathname, allOn), pathname).toBe(true);
    }
  });

  it("keeps the price list independent from b2b", () => {
    const flags = withFlags({ priceList: true });

    expect(isPathAllowed("/daftar-harga", flags)).toBe(true);
    expect(isPathAllowed("/api/price-list/2", flags)).toBe(true);
    expect(isPathAllowed("/admin/harga", flags)).toBe(true);

    expect(isPathAllowed("/instansi", flags)).toBe(false);
    expect(isPathAllowed("/admin/inbox", flags)).toBe(false);
  });

  it("allows the admin inbox when either events or b2b is on", () => {
    expect(isPathAllowed("/admin/inbox", withFlags({ events: true }))).toBe(
      true,
    );
    expect(isPathAllowed("/admin/inbox", withFlags({ b2b: true }))).toBe(true);
    expect(isPathAllowed("/admin/inbox", withFlags({ gallery: true }))).toBe(
      false,
    );
  });

  it("matches nested paths and leaves lookalike prefixes alone", () => {
    const eventsOn = withFlags({ events: true });

    expect(isPathAllowed("/admin/paket/1", eventsOn)).toBe(true);
    expect(isPathAllowed("/admin/paket/1/edit", eventsOn)).toBe(true);
    expect(isPathAllowed("/admin/kalender/2026-12-24", eventsOn)).toBe(true);
    expect(
      isPathAllowed("/api/price-list/2", withFlags({ priceList: true })),
    ).toBe(true);

    expect(isPathAllowed("/admin/paketbaru", allOff)).toBe(true);
    expect(isPathAllowed("/faq-extra", allOff)).toBe(true);
  });
});
