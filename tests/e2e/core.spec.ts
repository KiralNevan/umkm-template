import { expect, test } from "@playwright/test";

import { brand } from "@/lib/brand";

const disabledRoutes = [
  "/pesan-paket",
  "/instansi",
  "/daftar-harga",
  "/galeri-acara",
  "/faq",
];

for (const route of disabledRoutes) {
  test(`${route} mengembalikan 404 saat modul mati`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
  });
}

test("beranda core merender halaman asli", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    brand.tagline,
  );
});

test("katalog core merender halaman asli", async ({ page }) => {
  const response = await page.goto("/katalog");
  expect(response?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    `Katalog ${brand.name}.`,
  );
  await expect(
    page.getByRole("textbox", { name: "Cari produk" }),
  ).toBeVisible();
});
