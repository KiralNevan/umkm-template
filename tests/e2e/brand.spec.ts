import { expect, test } from "@playwright/test";

import { brand, brandTitle } from "@/lib/brand";

test("beranda memakai brand dari config", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(brand.name).first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Katalog" }).first(),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: /Produk pilihan/i }),
  ).toBeVisible();
});

test("header memakai nama brand aktif", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await expect(header.getByText(brand.name).first()).toBeVisible();
});

test("judul halaman tidak menggandakan nama brand", async ({ page }) => {
  await page.goto("/katalog");
  await expect(page).toHaveTitle(brandTitle("Katalog"));
});
