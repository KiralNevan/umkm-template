import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import { DEFAULT_SETTINGS, mergeSettings } from "@/lib/settings";

describe("DEFAULT_SETTINGS", () => {
  it("uses brand defaults", () => {
    expect(DEFAULT_SETTINGS.contact.whatsapp).toBe(
      brand.defaults.contact.whatsapp,
    );
    expect(DEFAULT_SETTINGS.legal.address).toBe(brand.defaults.legal.address);
  });
});

describe("mergeSettings capacity", () => {
  it("falls back to brand capacity defaults when the row is absent", () => {
    const settings = mergeSettings({});

    expect(settings.capacity.defaultMaxBoxes).toBe(
      brand.defaults.capacity.defaultMaxBoxes,
    );
    expect(settings.capacity.confirmed).toBe(brand.defaults.capacity.confirmed);
  });

  it("keeps an explicit null capacity as unset", () => {
    const settings = mergeSettings({
      capacity: { defaultMaxBoxes: null, confirmed: true },
    });

    expect(settings.capacity.defaultMaxBoxes).toBeNull();
    expect(settings.capacity.confirmed).toBe(true);
  });
});
