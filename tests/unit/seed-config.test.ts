import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import { tokoRotiRapiBrand } from "@/config/examples/toko-roti-rapi";
import { brandConfigSchema } from "@/config/types";
import {
  buildSeedSettings,
  DEFAULT_SEED_ADMIN_EMAIL,
  DEFAULT_SEED_ADMIN_PASSWORD,
  resolveSeedAdmin,
  shouldRotateSeedPassword,
} from "@/lib/seed-settings";
import { contactSchema } from "@/lib/validations/settings";
import {
  demoCategories,
  demoFaqs,
  demoGalleries,
  demoPackages,
  demoProducts,
} from "@/prisma/seed-demo";

const seedSettings = buildSeedSettings(brand);

describe("seed settings", () => {
  it("uses the active brand defaults", () => {
    expect(seedSettings.contact).toEqual(brand.defaults.contact);
    expect(seedSettings.hours).toEqual(brand.defaults.hours);
    expect(seedSettings.links).toEqual(brand.defaults.links);
    expect(seedSettings.legal).toEqual(brand.defaults.legal);
    expect(seedSettings.payments).toEqual(brand.defaults.payments);
    expect(seedSettings.capacity).toEqual(brand.defaults.capacity);
  });

  it("marks hours unconfirmed and seasonal inactive", () => {
    expect(seedSettings.hoursConfirmed).toBe(false);
    expect(seedSettings.seasonal).toEqual({
      active: false,
      label: "",
      note: "",
    });
  });

  it("produces contact data accepted by the real settings schema", () => {
    const result = contactSchema.safeParse(seedSettings.contact);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe(brand.defaults.contact.email);
      expect(result.data.whatsapp).toBe(brand.defaults.contact.whatsapp);
    }
  });

  it("keeps the active brand name and slug valid", () => {
    expect(brandConfigSchema.safeParse(brand).success).toBe(true);
    expect(brand.name.trim().length).toBeGreaterThan(0);
    expect(brand.slug).toMatch(/^[a-z0-9-]+$/);
  });

  it("validates the example instance config", () => {
    expect(brandConfigSchema.safeParse(tokoRotiRapiBrand).success).toBe(true);
  });

  it("follows a customized brand config", () => {
    const customBrand = {
      ...brand,
      name: "Usaha Uji",
      slug: "usaha-uji",
      defaults: {
        ...brand.defaults,
        contact: {
          whatsapp: "6281234567890",
          phone: "0215550100",
          email: "halo@usaha.test",
        },
      },
    };

    const customSettings = buildSeedSettings(customBrand);

    expect(customSettings.contact).toEqual(customBrand.defaults.contact);
    expect(contactSchema.safeParse(customSettings.contact).success).toBe(true);
  });
});

describe("seed admin defaults", () => {
  it("uses neutral development credentials when env is empty", () => {
    expect(resolveSeedAdmin({})).toEqual({
      email: DEFAULT_SEED_ADMIN_EMAIL,
      password: DEFAULT_SEED_ADMIN_PASSWORD,
    });
    expect(DEFAULT_SEED_ADMIN_EMAIL).toBe("admin@umkm.local");
  });

  it("normalizes an admin email override", () => {
    expect(
      resolveSeedAdmin({
        SEED_ADMIN_EMAIL: "  Admin@Example.com ",
        SEED_ADMIN_PASSWORD: "SuperSecret123!",
      }),
    ).toEqual({
      email: "admin@example.com",
      password: "SuperSecret123!",
    });
  });

  it("rejects an explicitly empty password instead of using the default", () => {
    expect(() => resolveSeedAdmin({ SEED_ADMIN_PASSWORD: "" })).toThrow(
      /minimal 12 karakter/,
    );
  });

  it("rejects a short password explicitly", () => {
    expect(() => resolveSeedAdmin({ SEED_ADMIN_PASSWORD: "pendek" })).toThrow(
      /minimal 12 karakter/,
    );
  });
});

describe("seed password rotation", () => {
  it("rotates only when the flag is exactly true", () => {
    expect(shouldRotateSeedPassword({})).toBe(false);
    expect(
      shouldRotateSeedPassword({ SEED_ADMIN_ROTATE_PASSWORD: "TRUE" }),
    ).toBe(false);
    expect(shouldRotateSeedPassword({ SEED_ADMIN_ROTATE_PASSWORD: "1" })).toBe(
      false,
    );
    expect(
      shouldRotateSeedPassword({ SEED_ADMIN_ROTATE_PASSWORD: "true" }),
    ).toBe(true);
  });

  it("rejects rotation without an explicit non-empty password", () => {
    expect(() =>
      resolveSeedAdmin({ SEED_ADMIN_ROTATE_PASSWORD: "true" }),
    ).toThrow(/SEED_ADMIN_PASSWORD eksplisit/);

    expect(() =>
      resolveSeedAdmin({
        SEED_ADMIN_ROTATE_PASSWORD: "true",
        SEED_ADMIN_PASSWORD: "",
      }),
    ).toThrow(/SEED_ADMIN_PASSWORD eksplisit/);
  });

  it("allows rotation with an explicit password", () => {
    expect(
      resolveSeedAdmin({
        SEED_ADMIN_ROTATE_PASSWORD: "true",
        SEED_ADMIN_PASSWORD: "PasswordBaru123!",
      }),
    ).toEqual({
      email: DEFAULT_SEED_ADMIN_EMAIL,
      password: "PasswordBaru123!",
    });
  });
});

describe("demo seed data", () => {
  it("creates the expected generic demo catalog", () => {
    expect(demoCategories.map((category) => category.slug)).toEqual([
      "produk",
      "kemasan",
      "acara",
      "musiman",
    ]);
    expect(demoProducts).toHaveLength(4);

    for (const product of demoProducts) {
      expect(Number.isInteger(product.priceMin)).toBe(true);
      expect(
        product.priceMax === null || Number.isInteger(product.priceMax),
      ).toBe(true);
      expect(product.imageUrl).toMatch(/^\/brand\/hero\/hero-[1-3]\.webp$/);
    }

    expect(demoPackages.map((item) => item.type)).toEqual([
      "SNACK_BOX",
      "NASI_BOX",
    ]);
    expect(demoPackages.every((item) => item.tier === "Contoh")).toBe(true);
    expect(demoGalleries).toHaveLength(2);
    expect(demoFaqs).toHaveLength(2);

    for (const item of demoGalleries) {
      expect(item.imageUrl).toMatch(/^\/brand\/hero\/hero-[1-3]\.webp$/);
    }
  });
});
