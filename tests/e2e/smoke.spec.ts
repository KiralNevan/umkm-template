import { expect, test } from "@playwright/test";

import { brand } from "@/lib/brand";
import { features } from "@/lib/features";

test("beranda menampilkan hero dan navigasi", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    brand.tagline,
  );
  const primaryCta = features.events ? "Pesan Paket Acara" : "Lihat Katalog";
  await expect(
    page.getByRole("link", { name: primaryCta }).first(),
  ).toBeVisible();
});

test("halaman admin tanpa sesi diarahkan ke login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole("heading", { name: "Masuk" })).toBeVisible();
});
