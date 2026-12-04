import type { FeatureFlags } from "@/config/types";
import { brand } from "@/lib/brand";

const envFlags: Record<keyof FeatureFlags, string> = {
  events: "FEATURE_EVENTS",
  b2b: "FEATURE_B2B",
  priceList: "FEATURE_PRICE_LIST",
  gallery: "FEATURE_GALLERY",
  faq: "FEATURE_FAQ",
  seasonal: "FEATURE_SEASONAL",
};

export function resolveFeatures(
  base: FeatureFlags,
  env: Record<string, string | undefined> = process.env,
): FeatureFlags {
  return Object.fromEntries(
    (Object.keys(base) as (keyof FeatureFlags)[]).map((key) => {
      const override = env[envFlags[key]];
      return [key, override === undefined ? base[key] : override === "true"];
    }),
  ) as FeatureFlags;
}

export const features = resolveFeatures(brand.features);
