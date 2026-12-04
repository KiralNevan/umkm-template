import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import { defineBrand, themeFeatureDefaults } from "@/config/types";
import { resolveFeatures, inboxEnabled } from "@/lib/features";
import { publicNavigation } from "@/lib/navigation";

const base = {
  events: false,
  b2b: false,
  priceList: false,
  gallery: false,
  faq: false,
  seasonal: false,
};

describe("resolveFeatures", () => {
  it("uses config defaults", () => {
    expect(resolveFeatures(base, {}).events).toBe(false);
  });

  it("allows env overrides", () => {
    expect(resolveFeatures(base, { FEATURE_EVENTS: "true" }).events).toBe(true);
    expect(
      resolveFeatures({ ...base, events: true }, { FEATURE_EVENTS: "false" })
        .events,
    ).toBe(false);
  });

  it("enables inbox when events or b2b is active", () => {
    expect(inboxEnabled({ ...base, events: true })).toBe(true);
    expect(inboxEnabled({ ...base, b2b: true })).toBe(true);
    expect(inboxEnabled(base)).toBe(false);
  });
});

describe("theme feature defaults", () => {
  it("enables every module for Artisan", () => {
    expect(themeFeatureDefaults.artisan).toEqual({
      events: true,
      b2b: true,
      priceList: true,
      gallery: true,
      faq: true,
      seasonal: true,
    });
    expect(
      defineBrand({ ...brand, theme: "artisan", features: {} }).features,
    ).toEqual(themeFeatureDefaults.artisan);
  });

  it.each(["coffee", "boutique"] as const)(
    "uses the spec defaults for %s",
    (theme) => {
      expect(themeFeatureDefaults[theme]).toEqual({
        events: false,
        b2b: false,
        priceList: true,
        gallery: true,
        faq: true,
        seasonal: false,
      });
      expect(defineBrand({ ...brand, theme, features: {} }).features).toEqual(
        themeFeatureDefaults[theme],
      );
    },
  );

  it("lets explicit features override theme defaults", () => {
    const resolved = defineBrand({
      ...brand,
      theme: "coffee",
      features: { events: true, seasonal: true },
    });

    expect(resolved.features).toEqual({
      events: true,
      b2b: false,
      priceList: true,
      gallery: true,
      faq: true,
      seasonal: true,
    });
  });
});

describe("publicNavigation", () => {
  it("always includes core pages", () => {
    expect(publicNavigation(base).map((item) => item.href)).toEqual([
      "/katalog",
      "/tentang",
    ]);
  });

  it("includes optional pages only when enabled", () => {
    const hrefs = publicNavigation({
      events: true,
      b2b: true,
      priceList: true,
      gallery: true,
      faq: true,
      seasonal: false,
    }).map((item) => item.href);

    expect(hrefs).toContain("/pesan-paket");
    expect(hrefs).toContain("/instansi");
    expect(hrefs).toContain("/daftar-harga");
    expect(hrefs).toContain("/galeri-acara");
    expect(hrefs).toContain("/faq");
  });
});
