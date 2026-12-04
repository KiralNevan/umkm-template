import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  findBrandLeaks,
  isAllowedPath,
  scanRepository,
} from "../../scripts/check-brand-leaks.mjs";

const samples = [
  ["Toko Roti Rapi", "Toko Roti Rapi"],
  ["toko roti rapi", "toko roti rapi"],
  ["toko-roti-rapi", "toko-roti-rapi"],
  ["toko_roti_rapi", "toko_roti_rapi"],
  ["tokoRotiRapi", "const tokoRotiRapi = true;"],
  ["toko  roti  rapi", "toko  roti  rapi"],
  ["roti-rapi", "roti-rapi"],
  ["Roti Rapi", "Roti Rapi"],
  ["CV. Toko Rapi", "CV. Toko Rapi"],
  ["CV Toko Rapi", "CV Toko Rapi"],
  ["Kauman", "Kauman"],
  ["rotirapi", "rotirapi"],
  ["AdminRapi1958", "AdminRapi1958"],
  ["rapi1958", "rapi1958"],
  ["1958", "sejak 1958"],
  ["6285100604013", "https://wa.me/6285100604013"],
  ["+62 851-0060-4013", "Telepon: +62 851-0060-4013"],
];

describe("brand leak patterns", () => {
  for (const [label, text] of samples) {
    it(`mendeteksi ${label}`, () => {
      expect(findBrandLeaks(text).length).toBeGreaterThan(0);
    });
  }

  it("meloloskan teks bersih", () => {
    expect(
      findBrandLeaks("UMKM Demo menjual produk lokal di Semarang."),
    ).toEqual([]);
  });

  it("tidak menandai rapi saja atau toko roti rapih", () => {
    expect(findBrandLeaks("Produk rapi untuk acara.")).toEqual([]);
    expect(findBrandLeaks("toko roti rapih")).toEqual([]);
    expect(findBrandLeaks("const tokoRotiRapih = true;")).toEqual([]);
  });
});

describe("allowlist path", () => {
  it("mengizinkan file identitas dan path contoh yang di-anchor dari root repo", () => {
    expect(isAllowedPath("config/brand.ts")).toBe(true);
    expect(isAllowedPath("./config/brand.ts")).toBe(true);
    expect(isAllowedPath("config/examples/toko-roti-rapi.ts")).toBe(true);
    expect(isAllowedPath("docs/examples/toko-roti-rapi/TODO.md")).toBe(true);
    expect(isAllowedPath("./config/examples/toko-roti-rapi.ts")).toBe(true);
  });

  it("tidak mengizinkan path aplikasi yang hanya mengandung string serupa", () => {
    expect(isAllowedPath("app/config/brand.ts")).toBe(false);
    expect(isAllowedPath("app/config/examples/foo.ts")).toBe(false);
    expect(isAllowedPath("lib/config/examples/foo.ts")).toBe(false);
    expect(isAllowedPath("config/examples-other/foo.ts")).toBe(false);
  });
});

describe("scanRepository wiring", () => {
  it("memindai root, ekstensi, dan allowlist dengan benar", async () => {
    const root = await mkdtemp(join(tmpdir(), "brand-leaks-"));
    try {
      await mkdir(join(root, "app", "nested"), { recursive: true });
      await mkdir(join(root, "config"), { recursive: true });
      await writeFile(
        join(root, "app", "leak.ts"),
        'export const leak = "Toko Roti Rapi";',
      );
      await writeFile(
        join(root, "app", "nested", "leak.css"),
        "/* Toko Roti Rapi */",
      );
      await writeFile(
        join(root, "app", "data.json"),
        '{"phone":"6285100604013"}',
      );
      await writeFile(join(root, "app", "clean.ts"), "export const clean = 1;");
      await writeFile(join(root, "app", "notes.md"), "Toko Roti Rapi");
      await writeFile(
        join(root, "config", "brand.ts"),
        'export const brand = "Toko Roti Rapi";',
      );
      await writeFile(join(root, "config", "leak.ts"), 'const x = "Kauman";');
      await writeFile(join(root, "proxy.ts"), 'const phone = "6285100604013";');
      await writeFile(
        join(root, "docker-compose.yml"),
        "container_name: rotirapi-db",
      );

      const files = scanRepository(root).map((hit) => hit.file);

      expect(files).toContain("app/leak.ts");
      expect(files).toContain("app/nested/leak.css");
      expect(files).toContain("app/data.json");
      expect(files).toContain("config/leak.ts");
      expect(files).toContain("proxy.ts");
      expect(files).toContain("docker-compose.yml");
      expect(files).not.toContain("app/clean.ts");
      expect(files).not.toContain("app/notes.md");
      expect(files).not.toContain("config/brand.ts");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
