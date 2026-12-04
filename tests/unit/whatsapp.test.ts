import { describe, expect, it } from "vitest";

import {
  buildInquiryMessage,
  buildWaUrl,
  normalizePhone,
} from "@/lib/whatsapp";

describe("normalizePhone", () => {
  it.each([
    ["081234567890", "6281234567890"],
    ["6281234567890", "6281234567890"],
    ["81234567890", "6281234567890"],
    ["+62 812-3456-7890", "6281234567890"],
  ])("menormalkan %s menjadi %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });
});

describe("buildInquiryMessage", () => {
  it("memuat kode, paket, tanggal, dan estimasi", () => {
    const message = buildInquiryMessage(
      {
        code: "RR-20261203-AB12",
        customerName: "Rina",
        packageName: "Paket Snack Box",
        tier: "Standar",
        quantity: 100,
        eventDate: "2026-12-20",
        eventTime: "09:00",
        method: "DELIVERY",
        address: "Jl. Pandanaran No. 1",
        estimatedTotal: 1_350_000,
        notes: "Tanpa kacang",
      },
      "UMKM Demo",
    );

    expect(message).toContain("RR-20261203-AB12");
    expect(message).toContain("Paket Snack Box — Standar");
    expect(message).toContain("100 dus");
    expect(message).toContain("20 Desember 2026");
    expect(message).toContain("1.350.000");
    expect(message).toContain("Tanpa kacang");
  });

  it("memakai nama usaha yang diberikan", () => {
    const message = buildInquiryMessage(
      {
        code: "RR-20261204-AB12",
        customerName: "Rina",
        packageName: "Paket",
        tier: "A",
        quantity: 20,
        eventDate: "2026-12-20",
        eventTime: "09:00",
        method: "PICKUP",
        estimatedTotal: 200_000,
      },
      "UMKM Demo",
    );
    expect(message).toContain("Halo UMKM Demo");
  });

  it("memotong catatan panjang tanpa menghilangkan kode", () => {
    const message = buildInquiryMessage(
      {
        code: "RR-20261203-AB12",
        customerName: "Rina",
        packageName: "Paket",
        tier: "A",
        quantity: 20,
        eventDate: "2026-12-20",
        eventTime: "09:00",
        method: "PICKUP",
        estimatedTotal: 200_000,
        notes: "x".repeat(1000),
      },
      "UMKM Demo",
    );
    expect(message).toContain("RR-20261203-AB12");
    expect(message.length).toBeLessThan(1500);
  });
});

describe("buildWaUrl", () => {
  it("mengenkode pesan dan memakai nomor 62", () => {
    const url = buildWaUrl("081234567890", "Halo & selamat #1");
    expect(url.startsWith("https://wa.me/6281234567890?text=")).toBe(true);
    expect(url).toContain(encodeURIComponent("Halo & selamat #1"));
  });
});
