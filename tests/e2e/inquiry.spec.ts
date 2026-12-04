import { expect, test } from "@playwright/test";
import { Client } from "pg";

import { applyE2eDatabaseEnv } from "./env";

applyE2eDatabaseEnv();

const connectionString = process.env.DATABASE_URL;
const adminEmail = process.env.E2E_ADMIN_EMAIL ?? "admin@umkm.local";
const adminPassword = process.env.E2E_ADMIN_PASSWORD ?? "AdminUmkm123!";

let db: Client;
const createdCodes: string[] = [];
let activePackage: {
  id: number;
  basePrice: number;
  minOrder: number;
  includesPackaging: boolean;
  packagingPrice: number | null;
} | null = null;

function jakartaDate(daysFromNow: number): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(Date.now() + daysFromNow * 86_400_000));
}

async function login(page: import("@playwright/test").Page) {
  await page.goto("/admin/login");
  await page.fill("#email", adminEmail);
  await page.fill("#password", adminPassword);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.waitForLoadState("networkidle");
}

async function cleanupInquiry(code: string) {
  await db.query('DELETE FROM "Inquiry" WHERE code = $1', [code]);
}

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  if (!connectionString) {
    throw new Error("DATABASE_URL wajib diisi untuk E2E.");
  }
  db = new Client({ connectionString });
  await db.connect();

  const result = await db.query<{
    id: number;
    basePrice: number;
    minOrder: number;
    includesPackaging: boolean;
    packagingPrice: number | null;
  }>(
    `SELECT id, "basePrice", "minOrder", "includesPackaging", "packagingPrice"
     FROM "PackageTemplate"
     WHERE "isActive" = true
     ORDER BY id ASC
     LIMIT 1`,
  );
  activePackage = result.rows[0] ?? null;
});

test.afterAll(async () => {
  if (createdCodes.length > 0) {
    await db.query('DELETE FROM "Inquiry" WHERE code = ANY($1::text[])', [
      createdCodes,
    ]);
  }
  await db.end();
});

test("simulator paket menyimpan inquiry dan muncul di inbox", async ({
  page,
}) => {
  test.skip(!activePackage, "Butuh paket aktif untuk menguji simulator.");
  await page.addInitScript(() => {
    window.open = () => null;
  });

  await page.goto(`/pesan-paket?paket=${activePackage!.id}`);
  await expect(
    page.getByRole("heading", { name: "1. Pilih paket" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Lanjut" }).click();

  await page.fill("#eventDate", jakartaDate(7));
  await expect(page.getByText("Tersedia", { exact: true })).toBeVisible({
    timeout: 15_000,
  });

  await page.getByRole("button", { name: "Lanjut" }).click();
  await page.fill("#customerName", "Uji E2E Simulator");
  await page.fill("#phone", "081234567890");
  await page.getByRole("checkbox", { name: /setuju/i }).check();
  await page.getByRole("button", { name: "Kirim Pesanan ke WhatsApp" }).click();

  await expect(
    page.getByRole("heading", { name: "Pesanan sudah dicatat." }),
  ).toBeVisible({ timeout: 20_000 });
  const body = await page.locator("body").innerText();
  const code = body.match(/RR-\d{8}-[A-Z0-9]{4}/)?.[0];
  expect(code).toBeTruthy();
  createdCodes.push(code!);

  const row = await db.query<{
    estimatedTotal: number;
    quantity: number;
    type: string;
  }>('SELECT "estimatedTotal", quantity, type FROM "Inquiry" WHERE code = $1', [
    code,
  ]);
  const expectedTotal =
    activePackage!.basePrice * activePackage!.minOrder +
    (activePackage!.includesPackaging
      ? 0
      : (activePackage!.packagingPrice ?? 0) * activePackage!.minOrder);
  expect(row.rows[0]).toMatchObject({
    estimatedTotal: expectedTotal,
    quantity: activePackage!.minOrder,
    type: "CUSTOM_BOX",
  });

  await login(page);
  await page.goto(`/admin/inbox?q=${code}`);
  await expect(page.getByText(code!, { exact: false }).first()).toBeVisible();

  await cleanupInquiry(code!);
});

test("form RFQ menyimpan permintaan instansi dan muncul di inbox", async ({
  page,
}) => {
  await page.goto("/instansi");
  await page.fill("#organization", "Instansi Uji E2E");
  await page.fill("#picName", "PIC Uji");
  await page.fill("#phone", "081298765432");
  await page.selectOption("#needType", "NASI_BOX");
  await page.fill("#quantity", "80");
  await page.fill("#eventDate", jakartaDate(10));
  await page.fill("#notes", "Uji E2E RFQ.");
  await page.getByRole("checkbox", { name: /setuju/i }).check();
  await page
    .getByRole("button", { name: "Kirim Permintaan Penawaran" })
    .click();

  await expect(
    page.getByRole("heading", { name: "Permintaan penawaran diterima." }),
  ).toBeVisible({ timeout: 20_000 });
  const body = await page.locator("body").innerText();
  const code = body.match(/RR-\d{8}-[A-Z0-9]{4}/)?.[0];
  expect(code).toBeTruthy();
  createdCodes.push(code!);

  const row = await db.query<{ type: string; organization: string }>(
    'SELECT type, organization FROM "Inquiry" WHERE code = $1',
    [code],
  );
  expect(row.rows[0]).toMatchObject({
    type: "RFQ",
    organization: "Instansi Uji E2E",
  });

  await login(page);
  await page.goto(`/admin/inbox?type=RFQ&q=${code}`);
  await expect(
    page.getByText("Instansi Uji E2E", { exact: false }).first(),
  ).toBeVisible();

  await cleanupInquiry(code!);
});
