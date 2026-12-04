import { notFound } from "next/navigation";

import type { FeatureFlags } from "@/config/types";
import { features } from "@/lib/feature-flags";

export { features, resolveFeatures } from "@/lib/feature-flags";

export function featureEnabled(flag: keyof FeatureFlags): boolean {
  return features[flag];
}

export function inboxEnabled(input: FeatureFlags = features): boolean {
  return input.events || input.b2b;
}

export function requireFeature(flag: keyof FeatureFlags): void {
  if (!features[flag]) notFound();
}
