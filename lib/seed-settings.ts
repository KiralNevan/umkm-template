import type { Prisma } from "@/generated/prisma/client";
import type { BrandConfig } from "@/config/types";

export const DEFAULT_SEED_ADMIN_EMAIL = "admin@umkm.local";
export const DEFAULT_SEED_ADMIN_PASSWORD = "AdminUmkm123!";
export const MIN_SEED_PASSWORD_LENGTH = 12;

export type SeedAdmin = {
  email: string;
  password: string;
};

export function resolveSeedAdmin(
  env: Record<string, string | undefined> = process.env,
): SeedAdmin {
  const email = (env.SEED_ADMIN_EMAIL || DEFAULT_SEED_ADMIN_EMAIL)
    .trim()
    .toLowerCase();

  if (shouldRotateSeedPassword(env) && !env.SEED_ADMIN_PASSWORD) {
    throw new Error(
      "SEED_ADMIN_ROTATE_PASSWORD=true membutuhkan SEED_ADMIN_PASSWORD eksplisit yang tidak kosong.",
    );
  }

  const password = env.SEED_ADMIN_PASSWORD ?? DEFAULT_SEED_ADMIN_PASSWORD;

  if (password.length < MIN_SEED_PASSWORD_LENGTH) {
    throw new Error(
      `SEED_ADMIN_PASSWORD minimal ${MIN_SEED_PASSWORD_LENGTH} karakter.`,
    );
  }

  return { email, password };
}

export function shouldRotateSeedPassword(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.SEED_ADMIN_ROTATE_PASSWORD === "true";
}

export function buildSeedSettings(
  config: BrandConfig,
): Record<string, Prisma.InputJsonValue> {
  return {
    ...config.defaults,
    hoursConfirmed: false,
    seasonal: {
      active: false,
      label: "",
      note: "",
    },
  };
}
