import { describe, expect, it } from "vitest";

import type { FeatureFlags } from "@/config/types";
import { adminNavigation } from "@/lib/navigation";

const allOff: FeatureFlags = {
  events: false,
  b2b: false,
  priceList: false,
  gallery: false,
  faq: false,
  seasonal: false,
};

function withFlags(overrides: Partial<FeatureFlags>): FeatureFlags {
  return { ...allOff, ...overrides };
}

describe("adminNavigation", () => {
  it("hides optional modules when disabled", () => {
    const items = adminNavigation(allOff, false);
    const labels = items.map((item) => item.label);

    expect(labels).toContain("Produk");
    expect(labels).not.toContain("Paket");
    expect(labels).not.toContain("Kalender");
    expect(labels).not.toContain("Inbox");
    expect(labels).not.toContain("Harga");
  });

  it("shows inbox when b2b is enabled", () => {
    const items = adminNavigation(
      {
        events: false,
        b2b: true,
        priceList: false,
        gallery: true,
        faq: true,
        seasonal: false,
      },
      true,
    );

    expect(items.map((item) => item.label)).toContain("Inbox");
  });

  it("shows event and price modules only when their flags are on", () => {
    const labels = adminNavigation(
      withFlags({ events: true, priceList: true }),
      false,
    ).map((item) => item.label);

    expect(labels).toContain("Paket");
    expect(labels).toContain("Kalender");
    expect(labels).toContain("Harga");
    expect(labels).not.toContain("Inbox");
  });

  it("keeps core modules in a stable order", () => {
    expect(adminNavigation(allOff, false).map((item) => item.label)).toEqual([
      "Dashboard",
      "Produk",
      "Kategori",
      "Audit",
      "Pengaturan",
    ]);
  });

  it("maps every item to a known icon key", () => {
    const icons = adminNavigation(
      withFlags({
        events: true,
        b2b: true,
        priceList: true,
        gallery: true,
        faq: true,
        seasonal: true,
      }),
      true,
    ).map((item) => item.icon);

    expect(icons).toEqual([
      "dashboard",
      "products",
      "packages",
      "gallery",
      "faq",
      "categories",
      "inbox",
      "calendar",
      "price",
      "audit",
      "settings",
    ]);
  });
});
