import { brand } from "@/config/brand";
import { themes } from "@/config/themes";

export { brand };
export const theme = themes[brand.theme];

export function brandTitle(page?: string): string {
  return page ? `${page} — ${brand.name}` : brand.name;
}

export function brandDescription(fallback?: string): string {
  return fallback ?? brand.description;
}
