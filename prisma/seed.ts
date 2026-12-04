import { config } from "dotenv";

import { hash } from "@node-rs/argon2";
import { PrismaPg } from "@prisma/adapter-pg";

import { brand } from "../config/brand";
import { PrismaClient } from "../generated/prisma/client";
import {
  buildSeedSettings,
  resolveSeedAdmin,
  shouldRotateSeedPassword,
} from "../lib/seed-settings";

config({ path: ".env.local" });
config();

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL atau DIRECT_URL wajib diisi untuk menjalankan seed.",
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const settings = buildSeedSettings(brand);

async function main() {
  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const { email, password } = resolveSeedAdmin();

  const passwordHash = await hash(password, {
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });

  const rotatePassword = shouldRotateSeedPassword();

  await prisma.user.upsert({
    where: { email },
    update: {
      name: "Owner",
      role: "OWNER",
      isActive: true,
      ...(rotatePassword ? { passwordHash } : {}),
    },
    create: {
      name: "Owner",
      email,
      passwordHash,
      role: "OWNER",
    },
  });

  console.log(
    `Seed selesai. Admin: ${email}${rotatePassword ? " (password dirotasi)" : ""}`,
  );
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.warn(
      "SEED_ADMIN_PASSWORD tidak diatur; memakai password default development.",
    );
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
