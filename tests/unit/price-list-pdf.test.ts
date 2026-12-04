import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";

import type { PriceListData } from "@/lib/price-list";
import { renderPriceListPdf, truncateToWidth } from "@/lib/price-list-pdf";

const longBrandName =
  "Usaha Mikro Kecil dan Menengah Contoh dengan Nama Sangat Panjang untuk Pengujian";

const data: PriceListData = {
  brandName: "UMKM Demo",
  version: "test",
  validFrom: "2026-12-04",
  validUntil: null,
  generatedAt: "2026-12-04T00:00:00.000Z",
  entity: "CV. Contoh",
  address: "Alamat contoh",
  phone: "0240000000",
  email: "halo@example.com",
  taxStatus: "Belum diatur",
  products: [
    {
      name: "Produk Contoh",
      category: "Contoh",
      unit: "pcs",
      priceMin: 10000,
      priceMax: null,
      priceNote: null,
      minOrder: 1,
      leadTimeDays: 0,
      taxStatus: "Belum diatur",
    },
  ],
  packages: [],
};

describe("renderPriceListPdf", () => {
  it("renders a PDF with the brand snapshot", async () => {
    const bytes = await renderPriceListPdf(data);
    expect(Buffer.from(bytes).subarray(0, 5).toString()).toBe("%PDF-");

    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getTitle()).toContain("UMKM Demo");
  });

  it("falls back to the entity for snapshots without a brand name", async () => {
    const bytes = await renderPriceListPdf({ ...data, brandName: "" });

    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getTitle()).toContain("CV. Contoh");
  });

  it("renders a PDF with a long brand name", async () => {
    const bytes = await renderPriceListPdf({
      ...data,
      brandName: longBrandName,
    });

    expect(Buffer.from(bytes).subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("truncates the header brand name to the printable width", () => {
    const measure = (value: string) => value.length * 10;
    const fitted = truncateToWidth(longBrandName.toUpperCase(), 120, measure);

    expect(measure(fitted)).toBeLessThanOrEqual(120);
    expect(fitted.endsWith("...")).toBe(true);
  });
});
