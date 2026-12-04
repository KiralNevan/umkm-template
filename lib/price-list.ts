import { brand } from "@/lib/brand";
import { getDb } from "@/lib/db";
import { features } from "@/lib/features";
import { getSettings } from "@/lib/settings";

export type PriceListProduct = {
  name: string;
  category: string;
  unit: string;
  priceMin: number;
  priceMax: number | null;
  priceNote: string | null;
  minOrder: number;
  leadTimeDays: number;
  taxStatus: string;
};

export type PriceListPackage = {
  name: string;
  type: string;
  tier: string;
  basePrice: number;
  includesPackaging: boolean;
  packagingPrice: number | null;
  includesDrink: boolean;
  drinkPrice: number | null;
  minOrder: number;
  leadTimeDays: number;
  compositionNote: string | null;
};

export type PriceListData = {
  brandName: string;
  version: string;
  validFrom: string;
  validUntil: string | null;
  generatedAt: string;
  entity: string;
  address: string;
  phone: string;
  email: string;
  taxStatus: string;
  products: PriceListProduct[];
  packages: PriceListPackage[];
};

const taxLabels: Record<string, string> = {
  BEBAS_PPN: "Bebas PPN",
  PPN: "PPN",
  PPH: "PPh",
  PAJAK_DAERAH: "Pajak daerah",
};

export async function buildPriceListData(meta: {
  version: string;
  validFrom: string;
  validUntil: string | null;
}): Promise<PriceListData> {
  const [settings, products] = await Promise.all([
    getSettings(),
    getDb().product.findMany({
      where: { isAvailable: true },
      orderBy: [
        { category: { sortOrder: "asc" } },
        { sortOrder: "asc" },
        { name: "asc" },
      ],
      include: { category: { select: { name: true } } },
    }),
  ]);

  const packages = features.events
    ? await getDb().packageTemplate.findMany({
        where: { isActive: true },
        orderBy: [{ type: "asc" }, { sortOrder: "asc" }, { tier: "asc" }],
      })
    : [];

  return {
    brandName: brand.name,
    version: meta.version,
    validFrom: meta.validFrom,
    validUntil: meta.validUntil,
    generatedAt: new Date().toISOString(),
    entity: settings.legal.entity,
    address: settings.legal.address,
    phone: settings.contact.phone,
    email: settings.contact.email,
    taxStatus: settings.legal.taxStatus,
    products: products.map((product) => ({
      name: product.name,
      category: product.category.name,
      unit: product.unit,
      priceMin: product.priceMin,
      priceMax: product.priceMax,
      priceNote: product.priceNote,
      minOrder: product.minOrder,
      leadTimeDays: product.leadTimeDays,
      taxStatus: taxLabels[product.taxStatus] ?? product.taxStatus,
    })),
    packages: packages.map((pkg) => ({
      name: pkg.name,
      type: pkg.type,
      tier: pkg.tier,
      basePrice: pkg.basePrice,
      includesPackaging: pkg.includesPackaging,
      packagingPrice: pkg.packagingPrice,
      includesDrink: pkg.includesDrink,
      drinkPrice: pkg.drinkPrice,
      minOrder: pkg.minOrder,
      leadTimeDays: pkg.leadTimeDays,
      compositionNote: pkg.compositionNote,
    })),
  };
}

export function priceListWarnings(data: PriceListData): string[] {
  const warnings: string[] = [];
  if (data.products.length === 0 && data.packages.length === 0) {
    warnings.push("Belum ada produk atau paket aktif untuk dimasukkan.");
  }
  if (data.products.some((product) => product.priceMin <= 0)) {
    warnings.push("Ada produk dengan harga 0. Periksa data produk.");
  }
  if (data.packages.some((pkg) => pkg.basePrice <= 0)) {
    warnings.push("Ada paket dengan harga dasar 0. Periksa data paket.");
  }
  if (!data.taxStatus.trim()) {
    warnings.push("Status pajak belum diisi di pengaturan legal.");
  }
  return warnings;
}

export function isPriceListExpired(validUntil: Date | string | null): boolean {
  if (!validUntil) return false;
  const value =
    typeof validUntil === "string"
      ? new Date(`${validUntil.slice(0, 10)}T23:59:59.999Z`)
      : validUntil;
  return value.getTime() < Date.now();
}
