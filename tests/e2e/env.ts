import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });
loadEnv();

const EXPECTED_DATABASE = "umkm_template";

function databaseName(url: string): string | null {
  try {
    return new URL(url).pathname.replace(/^\/+/, "").split("/")[0] ?? null;
  } catch {
    return null;
  }
}

export function resolveE2eDatabaseUrl(
  env: Record<string, string | undefined> = process.env,
): string {
  const url = env.E2E_DATABASE_URL || env.DATABASE_URL;

  if (!url) {
    throw new Error(
      'E2E_DATABASE_URL belum diatur. Set E2E_DATABASE_URL ke database uji umkm_template, misalnya E2E_DATABASE_URL="postgresql://postgres:postgres@localhost:5433/umkm_template?schema=public".',
    );
  }

  const name = databaseName(url);
  if (!name) {
    throw new Error(
      "E2E_DATABASE_URL tidak valid. Gunakan connection string PostgreSQL yang lengkap.",
    );
  }

  if (name !== EXPECTED_DATABASE && env.E2E_ALLOW_DATABASE !== "true") {
    throw new Error(
      `E2E menolak database "${name}". Set E2E_DATABASE_URL ke database umkm_template atau set E2E_ALLOW_DATABASE=true secara eksplisit untuk database uji lain.`,
    );
  }

  return url;
}

export function applyE2eDatabaseEnv(
  env: Record<string, string | undefined> = process.env,
): string {
  const url = resolveE2eDatabaseUrl(env);
  env.DATABASE_URL = url;
  env.DIRECT_URL = url;
  return url;
}

applyE2eDatabaseEnv();
