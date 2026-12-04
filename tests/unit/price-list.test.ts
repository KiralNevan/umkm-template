import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  features: { events: false },
  getSettings: vi.fn(),
  productFindMany: vi.fn(),
  packageFindMany: vi.fn(),
  getDb: vi.fn(),
}));

vi.mock("@/lib/db", () => ({ getDb: mocks.getDb }));
vi.mock("@/lib/settings", () => ({ getSettings: mocks.getSettings }));
vi.mock("@/lib/features", () => ({ features: mocks.features }));

import { brand } from "@/config/brand";
import { buildPriceListData } from "@/lib/price-list";

const meta = {
  version: "v1",
  validFrom: "2026-12-04",
  validUntil: null,
};

describe("buildPriceListData", () => {
  beforeEach(() => {
    mocks.features.events = false;
    mocks.getSettings.mockResolvedValue({
      legal: {
        entity: "CV. Contoh",
        address: "Alamat contoh",
        taxStatus: "Belum diatur",
      },
      contact: { phone: "0240000000", email: "halo@example.com" },
    });
    mocks.productFindMany.mockResolvedValue([
      {
        name: "Produk Contoh",
        category: { name: "Contoh" },
        unit: "pcs",
        priceMin: 10000,
        priceMax: null,
        priceNote: null,
        minOrder: 1,
        leadTimeDays: 0,
        taxStatus: "BEBAS_PPN",
      },
    ]);
    mocks.packageFindMany.mockResolvedValue([]);
    mocks.getDb.mockReturnValue({
      product: { findMany: mocks.productFindMany },
      packageTemplate: { findMany: mocks.packageFindMany },
    });
  });

  it("includes the brand name and skips packages when events is off", async () => {
    const data = await buildPriceListData(meta);

    expect(data.brandName).toBe(brand.name);
    expect(data.packages).toEqual([]);
    expect(mocks.packageFindMany).not.toHaveBeenCalled();
  });

  it("includes active packages when events is on", async () => {
    mocks.features.events = true;
    mocks.packageFindMany.mockResolvedValue([
      {
        name: "Paket Contoh",
        type: "SNACK_BOX",
        tier: "A",
        basePrice: 20000,
        includesPackaging: true,
        packagingPrice: null,
        includesDrink: false,
        drinkPrice: null,
        minOrder: 10,
        leadTimeDays: 2,
        compositionNote: null,
      },
    ]);

    const data = await buildPriceListData(meta);

    expect(mocks.packageFindMany).toHaveBeenCalledOnce();
    expect(data.packages).toHaveLength(1);
    expect(data.packages[0]?.name).toBe("Paket Contoh");
  });
});
