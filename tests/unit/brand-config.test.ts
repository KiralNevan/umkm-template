import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import { brandConfigSchema } from "@/config/types";
import { brandTitle } from "@/lib/brand";

describe("brand config", () => {
  it("validates the default demo brand", () => {
    expect(brandConfigSchema.safeParse(brand).success).toBe(true);
  });

  it("uses a url-safe slug", () => {
    expect(brand.slug).toMatch(/^[a-z0-9-]+$/);
  });

  it("builds a page title from the brand", () => {
    expect(brandTitle("Katalog")).toBe(`Katalog — ${brand.name}`);
    expect(brandTitle()).toBe(brand.name);
  });
});
