import { expect, test } from "@playwright/test";

test("price list aktif tanpa b2b", async ({ page }) => {
  const price = await page.goto("/daftar-harga");
  expect(price?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const b2b = await page.goto("/instansi");
  expect(b2b?.status()).toBe(404);
});
