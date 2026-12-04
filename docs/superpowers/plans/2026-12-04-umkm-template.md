# UMKM Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengubah aplikasi Toko Roti Rapi menjadi template website UMKM config-driven dengan tiga tema dan modul opsional.

**Architecture:** Satu aplikasi Next.js dengan identitas dari `config/brand.ts`, tema dari `config/themes.ts`, dan flag modul dari `config/features.ts`. Konten tetap di CMS/database. Setiap UMKM memakai deployment dan database terpisah.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, Prisma 7, PostgreSQL 16, Auth.js v5, Zod, Vitest, Playwright, `sharp`, `pdf-lib`.

**Spec:** `docs/superpowers/specs/2026-12-04-umkm-template-design.md`

## Global Constraints

- Satu deployment per UMKM; jangan membuat multi-tenant.
- Identitas visual dari config; konten dari CMS.
- Tema hanya `artisan`, `coffee`, `boutique`; font hanya Source Serif 4 dan Jost.
- Core: profil, katalog, WhatsApp, CMS produk/kategori/pengaturan, audit.
- Opsional: `events`, `b2b`, `priceList`, `gallery`, `faq`, `seasonal`.
- `priceList` independen dari `b2b`.
- Inbox aktif jika `events || b2b`.
- Route yang flag-nya mati wajib `notFound()`.
- Tidak boleh ada string brand Toko Roti Rapi di kode aplikasi di luar `config/examples/`, test, dan dokumentasi instance.
- Semua warna teks normal minimal kontras 4.5:1; elemen UI minimal 3:1.
- Setiap task berakhir dengan `pnpm lint`, `pnpm typecheck`, dan test terkait lulus.
- Commit kecil setelah setiap task.

---

### Task 1: Config contract, tema, dan brand default

**Files:**
- Create: `config/types.ts`
- Create: `config/themes.ts`
- Create: `config/brand.ts`
- Create: `lib/brand.ts`
- Test: `tests/unit/brand-config.test.ts`

**Interfaces:**
- Produces: `BrandConfig`, `FeatureFlags`, `Theme`, `ThemeName`, `brand`, `theme`, `brandTitle(page?)`.
- `FeatureFlags = { events: boolean; b2b: boolean; priceList: boolean; gallery: boolean; faq: boolean; seasonal: boolean }`.

- [ ] **Step 1: Write the failing test**

```ts
// tests/unit/brand-config.test.ts
import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import { brandConfigSchema } from "@/config/types";
import { brandTitle } from "@/lib/brand";

describe("brand config", () => {
  it("validates the default demo brand", () => {
    expect(brandConfigSchema.safeParse(brand).success).toBe(true);
  });

  it("uses a url-safe slug", () => {
    expect(brand.slug).toMatch(/^[a-z0-9-]+$/);
  });

  it("builds a page title from the brand", () => {
    expect(brandTitle("Katalog")).toBe(`Katalog — ${brand.name}`);
    expect(brandTitle()).toBe(brand.name);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run tests/unit/brand-config.test.ts`
Expected: FAIL karena `@/config/brand` belum ada.

- [ ] **Step 3: Create `config/types.ts`**

```ts
import { z } from "zod";

export const THEME_NAMES = ["artisan", "coffee", "boutique"] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const TRUST_ICONS = [
  "wheat",
  "leaf",
  "clock",
  "map-pin",
  "building",
  "sparkles",
] as const;
export type TrustIconName = (typeof TRUST_ICONS)[number];

export const featureFlagsSchema = z.object({
  events: z.boolean(),
  b2b: z.boolean(),
  priceList: z.boolean(),
  gallery: z.boolean(),
  faq: z.boolean(),
  seasonal: z.boolean(),
});
export type FeatureFlags = z.infer<typeof featureFlagsSchema>;

const dayHoursSchema = z.object({
  open: z.string().regex(/^\d{2}:\d{2}$/),
  close: z.string().regex(/^\d{2}:\d{2}$/),
  closed: z.boolean(),
});

const contactSchema = z.object({
  whatsapp: z.string().min(8),
  phone: z.string().min(5),
  email: z.string().min(3),
});

const linksSchema = z.object({
  grabFood: z.string(),
  belaPengadaan: z.string(),
  instagram: z.string(),
  tiktok: z.string(),
  maps: z.string(),
});

const legalSchema = z.object({
  entity: z.string().min(1),
  taxStatus: z.string(),
  address: z.string().min(5),
});

const defaultsSchema = z.object({
  contact: contactSchema,
  hours: z.object({
    monday: dayHoursSchema,
    tuesday: dayHoursSchema,
    wednesday: dayHoursSchema,
    thursday: dayHoursSchema,
    friday: dayHoursSchema,
    saturday: dayHoursSchema,
    sunday: dayHoursSchema,
  }),
  links: linksSchema,
  legal: legalSchema,
  payments: z.array(z.string()).min(1),
  capacity: z.object({
    defaultMaxBoxes: z.number().int().min(0).nullable(),
    confirmed: z.boolean(),
  }),
});
export type SiteSettingsDefaults = z.infer<typeof defaultsSchema>;

export const heroSlideSchema = z.object({
  image: z.string().startsWith("/"),
  alt: z.string().min(1),
  label: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
  href: z.string().startsWith("/"),
  cta: z.string().min(1),
});
export type HeroSlide = z.infer<typeof heroSlideSchema>;

export const valueItemSchema = z.object({
  icon: z.enum(TRUST_ICONS),
  title: z.string().min(1),
  description: z.string().min(1),
});
export type ValueItem = z.infer<typeof valueItemSchema>;

export const brandConfigSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  shortName: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  establishedYear: z.number().int().min(1800).optional(),
  location: z.object({
    city: z.string().min(1),
    area: z.string().min(1),
    address: z.string().min(5),
    mapsUrl: z.string().min(5),
  }),
  logo: z.object({
    src: z.string().startsWith("/"),
    alt: z.string().min(1),
  }),
  ogImage: z.string().startsWith("/"),
  theme: z.enum(THEME_NAMES),
  schemaType: z.enum([
    "LocalBusiness",
    "Bakery",
    "CafeOrCoffeeShop",
    "Store",
  ]),
  features: featureFlagsSchema,
  heroSlides: z.array(heroSlideSchema).min(1),
  trustItems: z.array(
    z.object({ icon: z.enum(TRUST_ICONS), label: z.string().min(1) }),
  ).min(1),
  values: z.array(valueItemSchema).min(1).max(4),
  galleryLabels: z.object({
    TAMPAHAN: z.string().min(1),
    HANTARAN: z.string().min(1),
    PARCEL: z.string().min(1),
  }),
  packageTypeLabels: z.object({
    SNACK_BOX: z.string().min(1),
    NASI_BOX: z.string().min(1),
    TAMPAHAN: z.string().min(1),
  }),
  defaults: defaultsSchema,
});
export type BrandConfig = z.infer<typeof brandConfigSchema>;

export function defineBrand(config: BrandConfig): BrandConfig {
  return brandConfigSchema.parse(config);
}

export type Theme = {
  label: string;
  colors: {
    ink: string;
    cocoa: string;
    clay: string;
    cream: string;
    sand: string;
    linen: string;
    gold: string;
    goldDeep: string;
    green: string;
    red: string;
    background: string;
    surface: string;
    surfaceMuted: string;
    foreground: string;
    mutedForeground: string;
    border: string;
    controlBorder: string;
    primary: string;
    primaryForeground: string;
    accent: string;
    accentForeground: string;
    link: string;
    focus: string;
    success: string;
    danger: string;
    wa: string;
  };
  fonts: {
    body: "serif" | "sans";
    display: "serif" | "sans";
  };
};
```

- [ ] **Step 4: Create `config/themes.ts`**

```ts
import type { Theme, ThemeName } from "@/config/types";

const artisan: Theme = {
  label: "Artisan",
  colors: {
    ink: "#24170F",
    cocoa: "#4A2C1D",
    clay: "#7A4A2B",
    cream: "#FBF5EA",
    sand: "#F3E7D3",
    linen: "#E6D6BE",
    gold: "#B07D2A",
    goldDeep: "#7D5518",
    green: "#245C43",
    red: "#9E3B2E",
    background: "#F3E7D3",
    surface: "#FBF5EA",
    surfaceMuted: "#E6D6BE",
    foreground: "#24170F",
    mutedForeground: "#5F5044",
    border: "#D8C4A8",
    controlBorder: "#9C7F62",
    primary: "#4A2C1D",
    primaryForeground: "#FBF5EA",
    accent: "#9E3B2E",
    accentForeground: "#FBF5EA",
    link: "#7D5518",
    focus: "#9E3B2E",
    success: "#245C43",
    danger: "#8A2F25",
    wa: "#245C43",
  },
  fonts: { body: "serif", display: "serif" },
};

const coffee: Theme = {
  label: "Coffee",
  colors: {
    ink: "#241B16",
    cocoa: "#3B2A21",
    clay: "#6B5546",
    cream: "#F8F1E7",
    sand: "#EAE1D4",
    linen: "#D8C8B6",
    gold: "#A9B08F",
    goldDeep: "#4E5A3E",
    green: "#3F5D4A",
    red: "#8A4726",
    background: "#EAE1D4",
    surface: "#F8F1E7",
    surfaceMuted: "#DED0BE",
    foreground: "#241B16",
    mutedForeground: "#5E5146",
    border: "#D8C8B6",
    controlBorder: "#8E7358",
    primary: "#3B2A21",
    primaryForeground: "#F8F1E7",
    accent: "#8A4726",
    accentForeground: "#F8F1E7",
    link: "#4E5A3E",
    focus: "#8A4726",
    success: "#3F5D4A",
    danger: "#8A2F25",
    wa: "#3F5D4A",
  },
  fonts: { body: "sans", display: "serif" },
};

const boutique: Theme = {
  label: "Boutique",
  colors: {
    ink: "#211D19",
    cocoa: "#2E2924",
    clay: "#6B5A4B",
    cream: "#FCF8F3",
    sand: "#F7F1E9",
    linen: "#E8DCCF",
    gold: "#A8875A",
    goldDeep: "#7A5B32",
    green: "#3F5D4A",
    red: "#8B5E4A",
    background: "#F7F1E9",
    surface: "#FCF8F3",
    surfaceMuted: "#EADFD2",
    foreground: "#211D19",
    mutedForeground: "#5C5148",
    border: "#E0D2C4",
    controlBorder: "#8E7358",
    primary: "#2E2924",
    primaryForeground: "#FCF8F3",
    accent: "#8B5E4A",
    accentForeground: "#FCF8F3",
    link: "#7A5B32",
    focus: "#8B5E4A",
    success: "#3F5D4A",
    danger: "#8A2F25",
    wa: "#3F5D4A",
  },
  fonts: { body: "serif", display: "serif" },
};

export const themes: Record<ThemeName, Theme> = {
  artisan,
  coffee,
  boutique,
};
```

- [ ] **Step 5: Create `config/brand.ts`**

Gunakan nilai demo netral berikut. Ganti `heroSlides` ke aset placeholder yang dibuat di Task 9.

```ts
import { defineBrand } from "@/config/types";

const weekday = { open: "08:00", close: "20:00", closed: false };

export const brand = defineBrand({
  slug: "umkm-demo",
  name: "UMKM Demo",
  shortName: "UMKM",
  tagline: "Produk lokal, disiapkan rapi.",
  description:
    "Contoh website profil UMKM dengan katalog produk dan pemesanan acara. Ganti identitas ini di config/brand.ts.",
  establishedYear: 2026,
  location: {
    city: "Semarang",
    area: "Kota",
    address: "Alamat contoh — ganti di config/brand.ts",
    mapsUrl: "https://maps.google.com",
  },
  logo: { src: "/brand/logo.webp", alt: "Logo UMKM Demo" },
  ogImage: "/brand/og.webp",
  theme: "artisan",
  schemaType: "LocalBusiness",
  features: {
    events: true,
    b2b: true,
    priceList: true,
    gallery: true,
    faq: true,
    seasonal: true,
  },
  heroSlides: [
    {
      image: "/brand/hero/hero-1.webp",
      alt: "Produk unggulan UMKM Demo",
      label: "Produk lokal",
      title: "Dibuat dekat, disiapkan rapi.",
      text: "Contoh slide pertama. Ganti gambar dan teks di config/brand.ts.",
      href: "/katalog",
      cta: "Lihat katalog",
    },
    {
      image: "/brand/hero/hero-2.webp",
      alt: "Kemasan produk UMKM Demo",
      label: "Kemasan",
      title: "Siap untuk hadiah dan acara.",
      text: "Contoh slide kedua untuk menunjukkan produk lain.",
      href: "/katalog",
      cta: "Lihat produk",
    },
    {
      image: "/brand/hero/hero-3.webp",
      alt: "Suasana produksi UMKM Demo",
      label: "Proses",
      title: "Dikerjakan dengan tangan.",
      text: "Contoh slide ketiga. Gunakan foto asli usaha Anda.",
      href: "/tentang",
      cta: "Tentang kami",
    },
  ],
  trustItems: [
    { icon: "clock", label: "Sejak 2026" },
    { icon: "map-pin", label: "Semarang" },
    { icon: "building", label: "Profil usaha" },
    { icon: "wheat", label: "Katalog produk" },
  ],
  values: [
    {
      icon: "leaf",
      title: "Bahan pilihan",
      description: "Contoh nilai usaha. Ganti dengan cerita brand Anda.",
    },
    {
      icon: "clock",
      title: "Dibuat segar",
      description: "Contoh nilai usaha. Ganti dengan proses produksi Anda.",
    },
    {
      icon: "sparkles",
      title: "Rapi untuk acara",
      description: "Contoh nilai usaha. Ganti dengan layanan Anda.",
    },
  ],
  galleryLabels: {
    TAMPAHAN: "Koleksi",
    HANTARAN: "Acara",
    PARCEL: "Musiman",
  },
  packageTypeLabels: {
    SNACK_BOX: "Paket Box",
    NASI_BOX: "Paket Nasi",
    TAMPAHAN: "Tampahan",
  },
  defaults: {
    contact: {
      whatsapp: "6280000000000",
      phone: "0240000000",
      email: "halo@example.com",
    },
    hours: {
      monday: weekday,
      tuesday: weekday,
      wednesday: weekday,
      thursday: weekday,
      friday: weekday,
      saturday: weekday,
      sunday: weekday,
    },
    links: {
      grabFood: "",
      belaPengadaan: "",
      instagram: "",
      tiktok: "",
      maps: "https://maps.google.com",
    },
    legal: {
      entity: "Nama Badan Usaha — ganti di config",
      taxStatus: "Belum diatur",
      address: "Alamat contoh — ganti di config/brand.ts",
    },
    payments: ["CASH"],
    capacity: { defaultMaxBoxes: 50, confirmed: false },
  },
});
```

- [ ] **Step 6: Create `lib/brand.ts`**

```ts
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
```

- [ ] **Step 7: Run test and typecheck**

Run: `pnpm vitest run tests/unit/brand-config.test.ts`
Expected: PASS.

Run: `pnpm typecheck`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add config lib/brand.ts tests/unit/brand-config.test.ts
git commit -m "feat: add brand config and theme presets"
```

---

### Task 2: Theme CSS variables dan root layout

**Files:**
- Create: `lib/theme.ts`
- Test: `tests/unit/theme.test.ts`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: `Theme`, `ThemeName`, `brand`.
- Produces: `themeToCssVars(theme)`, `contrastRatio(foreground, background)`, `themeContrastPairs(theme)`.

- [ ] **Step 1: Write the failing test**

```ts
// tests/unit/theme.test.ts
import { describe, expect, it } from "vitest";

import { themes } from "@/config/themes";
import { contrastRatio, themeContrastPairs, themeToCssVars } from "@/lib/theme";

describe("themes", () => {
  it("maps font roles to the loaded font variables", () => {
    const vars = themeToCssVars(themes.artisan);
    expect(vars["--font-body"]).toBe("var(--font-source-serif)");
    expect(vars["--font-display"]).toBe("var(--font-source-serif)");
    expect(themeToCssVars(themes.coffee)["--font-body"]).toBe("var(--font-jost)");
  });

  it.each(Object.entries(themes))("%s meets text contrast", (_name, theme) => {
    for (const pair of themeContrastPairs(theme)) {
      expect(contrastRatio(pair.foreground, pair.background)).toBeGreaterThanOrEqual(
        pair.minimum,
      );
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run tests/unit/theme.test.ts`
Expected: FAIL karena `@/lib/theme` belum ada.

- [ ] **Step 3: Create `lib/theme.ts`**

```ts
import type { CSSProperties } from "react";

import type { Theme } from "@/config/types";

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function themeContrastPairs(theme: Theme) {
  return [
    { foreground: theme.colors.foreground, background: theme.colors.background, minimum: 4.5 },
    { foreground: theme.colors.foreground, background: theme.colors.surface, minimum: 4.5 },
    { foreground: theme.colors.mutedForeground, background: theme.colors.background, minimum: 4.5 },
    { foreground: theme.colors.accent, background: theme.colors.background, minimum: 4.5 },
    { foreground: theme.colors.link, background: theme.colors.background, minimum: 4.5 },
    { foreground: theme.colors.gold, background: theme.colors.ink, minimum: 4.5 },
    { foreground: theme.colors.primaryForeground, background: theme.colors.primary, minimum: 4.5 },
    { foreground: theme.colors.accentForeground, background: theme.colors.accent, minimum: 4.5 },
    { foreground: theme.colors.background, background: theme.colors.ink, minimum: 4.5 },
    { foreground: theme.colors.controlBorder, background: theme.colors.background, minimum: 3 },
    { foreground: theme.colors.controlBorder, background: theme.colors.surface, minimum: 3 },
    { foreground: theme.colors.focus, background: theme.colors.background, minimum: 3 },
  ];
}

export function themeToCssVars(theme: Theme): CSSProperties {
  const font = (role: "serif" | "sans") =>
    role === "serif" ? "var(--font-source-serif)" : "var(--font-jost)";

  return {
    "--color-ink": theme.colors.ink,
    "--color-cocoa": theme.colors.cocoa,
    "--color-clay": theme.colors.clay,
    "--color-cream": theme.colors.cream,
    "--color-sand": theme.colors.sand,
    "--color-linen": theme.colors.linen,
    "--color-gold": theme.colors.gold,
    "--color-gold-deep": theme.colors.goldDeep,
    "--color-green": theme.colors.green,
    "--color-red": theme.colors.red,
    "--color-background": theme.colors.background,
    "--color-surface": theme.colors.surface,
    "--color-surface-muted": theme.colors.surfaceMuted,
    "--color-foreground": theme.colors.foreground,
    "--color-muted-foreground": theme.colors.mutedForeground,
    "--color-border": theme.colors.border,
    "--color-control-border": theme.colors.controlBorder,
    "--color-primary": theme.colors.primary,
    "--color-primary-foreground": theme.colors.primaryForeground,
    "--color-accent": theme.colors.accent,
    "--color-accent-foreground": theme.colors.accentForeground,
    "--color-link": theme.colors.link,
    "--color-focus": theme.colors.focus,
    "--color-success": theme.colors.success,
    "--color-danger": theme.colors.danger,
    "--color-wa": theme.colors.wa,
    "--font-body": font(theme.fonts.body),
    "--font-display": font(theme.fonts.display),
  } as CSSProperties;
}
```

- [ ] **Step 4: Update `app/globals.css`**

Ubah dua aturan base:

```css
body {
  background-color: var(--color-background);
  color: var(--color-foreground);
  font-family: var(--font-body);
}

h1,
h2,
h3,
h4 {
  font-family: var(--font-display);
  font-weight: 400;
  text-wrap: balance;
}
```

Pertahankan blok `@theme` sebagai fallback Artisan. Tambahkan `--color-control-border: #9C7F62` di fallback, dan aturan unlayered agar kontrol form memakai border yang lolos 3:1:

```css
input:not([type="checkbox"]):not([type="radio"]),
textarea,
select {
  border-color: var(--color-control-border);
}
```

Tambahkan juga utility berikut agar body copy mengikuti tema:

```css
@layer components {
  .font-body {
    font-family: var(--font-body);
  }
}
```

- [ ] **Step 5: Update `app/layout.tsx`**

Ganti metadata hardcoded dan tambahkan CSS variables.

```tsx
import type { Metadata } from "next";
import { Jost, Source_Serif_4 } from "next/font/google";
import type { CSSProperties } from "react";

import { brand } from "@/lib/brand";
import { theme } from "@/lib/brand";
import { themeToCssVars } from "@/lib/theme";

import "./globals.css";

const sans = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  weight: ["400", "500", "600"],
  display: "swap",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s — ${brand.name}`,
  },
  description: brand.description,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: brand.name,
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: [
      {
        url: brand.ogImage,
        width: 1200,
        height: 630,
        alt: brand.logo.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: [brand.ogImage],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${sans.variable} ${serif.variable}`}
      style={themeToCssVars(theme) as CSSProperties}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
```

- [ ] **Step 6: Run tests, typecheck, build**

Run: `pnpm vitest run tests/unit/theme.test.ts tests/unit/brand-config.test.ts`
Expected: PASS.

Run: `pnpm typecheck && pnpm build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add app/globals.css app/layout.tsx lib/theme.ts tests/unit/theme.test.ts
git commit -m "feat: inject brand theme tokens at runtime"
```

---

### Task 3: Feature resolver dan navigasi

**Files:**
- Create: `lib/features.ts`
- Create: `lib/navigation.ts`
- Test: `tests/unit/features.test.ts`

**Interfaces:**
- Consumes: `brand.features`.
- Produces: `features`, `featureEnabled(flag)`, `inboxEnabled()`, `requireFeature(flag)`, `publicNavigation()`, `footerNavigation()`.

- [ ] **Step 1: Write the failing test**

```ts
// tests/unit/features.test.ts
import { describe, expect, it } from "vitest";

import { resolveFeatures, inboxEnabled } from "@/lib/features";
import { publicNavigation } from "@/lib/navigation";

const base = {
  events: false,
  b2b: false,
  priceList: false,
  gallery: false,
  faq: false,
  seasonal: false,
};

describe("resolveFeatures", () => {
  it("uses config defaults", () => {
    expect(resolveFeatures(base, {}).events).toBe(false);
  });

  it("allows env overrides", () => {
    expect(resolveFeatures(base, { FEATURE_EVENTS: "true" }).events).toBe(true);
    expect(
      resolveFeatures({ ...base, events: true }, { FEATURE_EVENTS: "false" }).events,
    ).toBe(false);
  });

  it("enables inbox when events or b2b is active", () => {
    expect(inboxEnabled({ ...base, events: true })).toBe(true);
    expect(inboxEnabled({ ...base, b2b: true })).toBe(true);
    expect(inboxEnabled(base)).toBe(false);
  });
});

describe("publicNavigation", () => {
  it("always includes core pages", () => {
    expect(publicNavigation(base).map((item) => item.href)).toEqual([
      "/katalog",
      "/tentang",
    ]);
  });

  it("includes optional pages only when enabled", () => {
    const hrefs = publicNavigation({
      events: true,
      b2b: true,
      priceList: true,
      gallery: true,
      faq: true,
      seasonal: false,
    }).map((item) => item.href);

    expect(hrefs).toContain("/pesan-paket");
    expect(hrefs).toContain("/instansi");
    expect(hrefs).toContain("/daftar-harga");
    expect(hrefs).toContain("/galeri-acara");
    expect(hrefs).toContain("/faq");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run tests/unit/features.test.ts`
Expected: FAIL karena modul belum ada.

- [ ] **Step 3: Create `lib/features.ts`**

```ts
import { notFound } from "next/navigation";

import { brand } from "@/lib/brand";
import type { FeatureFlags } from "@/config/types";

const envFlags: Record<keyof FeatureFlags, string> = {
  events: "FEATURE_EVENTS",
  b2b: "FEATURE_B2B",
  priceList: "FEATURE_PRICE_LIST",
  gallery: "FEATURE_GALLERY",
  faq: "FEATURE_FAQ",
  seasonal: "FEATURE_SEASONAL",
};

export function resolveFeatures(
  base: FeatureFlags,
  env: NodeJS.ProcessEnv = process.env,
): FeatureFlags {
  return Object.fromEntries(
    (Object.keys(base) as (keyof FeatureFlags)[]).map((key) => {
      const override = env[envFlags[key]];
      return [key, override === undefined ? base[key] : override === "true"];
    }),
  ) as FeatureFlags;
}

export const features = resolveFeatures(brand.features);

export function featureEnabled(flag: keyof FeatureFlags): boolean {
  return features[flag];
}

export function inboxEnabled(input: FeatureFlags = features): boolean {
  return input.events || input.b2b;
}

export function requireFeature(flag: keyof FeatureFlags): void {
  if (!features[flag]) notFound();
}
```

- [ ] **Step 4: Create `lib/navigation.ts`**

```ts
import type { FeatureFlags } from "@/config/types";
import { features } from "@/lib/features";

export type NavItem = { href: string; label: string };

export function publicNavigation(input: FeatureFlags = features): NavItem[] {
  return [
    { href: "/katalog", label: "Katalog" },
    ...(input.events ? [{ href: "/pesan-paket", label: "Paket Acara" }] : []),
    ...(input.gallery ? [{ href: "/galeri-acara", label: "Galeri" }] : []),
    ...(input.b2b ? [{ href: "/instansi", label: "Instansi" }] : []),
    ...(input.priceList ? [{ href: "/daftar-harga", label: "Daftar Harga" }] : []),
    { href: "/tentang", label: "Tentang" },
    ...(input.faq ? [{ href: "/faq", label: "FAQ" }] : []),
  ];
}

export function footerNavigation(input: FeatureFlags = features): NavItem[] {
  return [
    ...publicNavigation(input),
    { href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
  ];
}
```

- [ ] **Step 5: Run tests and typecheck**

Run: `pnpm vitest run tests/unit/features.test.ts`
Expected: PASS.

Run: `pnpm typecheck`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add lib/features.ts lib/navigation.ts tests/unit/features.test.ts
git commit -m "feat: add feature flags and navigation"
```

---

### Task 4: Header, footer, dan homepage dari config/CMS

**Files:**
- Modify: `components/layout/site-header.tsx`
- Modify: `components/layout/site-footer.tsx`
- Modify: `components/home/hero-slider.tsx`
- Modify: `app/(public)/page.tsx`
- Test: `tests/e2e/brand.spec.ts`

**Interfaces:**
- Consumes: `brand`, `theme`, `features`, `publicNavigation`, `footerNavigation`, `getPublicCategories`.
- Produces: UI yang tidak memuat string brand hardcoded.

- [ ] **Step 1: Write the failing E2E test**

```ts
// tests/e2e/brand.spec.ts
import { expect, test } from "@playwright/test";

test("beranda memakai brand dari config", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("UMKM Demo").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Katalog" }).first()).toBeVisible();
  await expect(page.getByRole("region", { name: /Produk pilihan/i })).toBeVisible();
});

test("header tidak menampilkan brand lama", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Toko Roti Rapi")).toHaveCount(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm playwright test tests/e2e/brand.spec.ts`
Expected: FAIL karena halaman masih memakai Toko Roti Rapi.

- [ ] **Step 3: Update header and footer**

- Header:
  - Import `brand`, `features`, `publicNavigation`.
  - Ganti teks nama dan lokasi dengan `brand.name`, `brand.location.area`.
  - Ganti array `navigation` dengan `publicNavigation()`.
  - CTA `Pesan Paket` hanya jika `features.events`; jika tidak, tampilkan `Lihat Katalog`.
  - Banner musiman hanya jika `features.seasonal && settings.seasonal.active`.
  - Logo `src={brand.logo.src}` `alt={brand.logo.alt}`.
- Footer:
  - Ganti `footerNav` dengan `footerNavigation()`.
  - Ganti nama, entity, alamat, kontak, tahun, dan area dengan `brand`/`settings`.
  - Link Instagram/TikTok hanya jika URL di settings tidak kosong.
  - Footer link `/daftar-harga` otomatis dari `footerNavigation()`.

- [ ] **Step 4: Update homepage**

- Hapus array `heroSlides` lokal; gunakan `brand.heroSlides`.
- Hapus array `trustItems` lokal; render `brand.trustItems` dengan mapping ikon:

```tsx
const trustIcons = {
  wheat: Wheat,
  leaf: Leaf,
  clock: Clock,
  "map-pin": MapPin,
  building: Building2,
  sparkles: Sparkles,
};
```

- Hapus array `categories` lokal. Ambil dari CMS:

```tsx
const [settings, products, galleries, categories] = await Promise.all([
  getSettings(),
  getPublicProducts({}),
  getPublicGalleries(),
  getPublicCategories(),
]);
```

- Hero memakai `brand.tagline` sebagai headline dan `brand.description` sebagai paragraf.
- Label hero memakai `brand.establishedYear`/`brand.location`.
- Section kategori memakai `categories.slice(0, 8)`; deskripsi diganti teks generik “Lihat produk dan harga” atau dihilangkan.
- Section event dan band B2B hanya dirender jika `features.events`.
- Section galeri hanya jika `features.gallery`.
- Judul “Mampir ke Kauman” menjadi `Mampir ke ${brand.location.area}`.
- Hapus semua `Toko Roti Rapi`/`Kauman`/`1958` literal dari file ini.

- [ ] **Step 5: Update hero slider without importing config into the client bundle**

`HeroSlider` is a client component. Jangan import `brand` di dalamnya. Tambahkan prop:

```ts
export function HeroSlider({
  slides,
  brandName,
}: {
  slides: HeroSlide[];
  brandName: string;
}) {
  // ...
  aria-label={`Produk pilihan ${brandName}`}
}
```

Di homepage (server component):

```tsx
<HeroSlider slides={brand.heroSlides} brandName={brand.name} />
```

- [ ] **Step 6: Run E2E, lint, typecheck**

Run: `pnpm playwright test tests/e2e/brand.spec.ts`
Expected: PASS.

Run: `pnpm lint && pnpm typecheck`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add app/(public)/page.tsx components/layout components/home tests/e2e/brand.spec.ts
git commit -m "feat: render header, footer, and homepage from brand config"
```

---

### Task 5: Halaman publik lain memakai brand/CMS

**Files:**
- Modify: `app/(public)/tentang/page.tsx`
- Modify: `app/(public)/katalog/page.tsx`
- Modify: `app/(public)/galeri-acara/page.tsx`
- Modify: `app/(public)/faq/page.tsx`
- Modify: `app/(public)/instansi/page.tsx`
- Modify: `app/(public)/pesan-paket/page.tsx`
- Modify: `app/(public)/kebijakan-privasi/page.tsx`
- Modify: `components/gallery/gallery-grid.tsx`
- Modify: `components/gallery/gallery-filter.tsx`
- Modify: `components/catalog/category-chips.tsx`
- Modify: `components/simulator/package-simulator.tsx`

**Interfaces:**
- Consumes: `brand`, `features`, `theme`, `brand.values`, `brand.galleryLabels`, `brand.packageTypeLabels`.
- Produces: tidak ada string brand/alamat/deskripsi bakery hardcoded di halaman publik.

- [ ] **Step 1: Update metadata and copy**

Untuk setiap halaman, ganti metadata hardcoded dengan `brandTitle`/`brand.description`:

```ts
import { brand } from "@/lib/brand";
import { brandTitle } from "@/lib/brand";

export const metadata = {
  title: brandTitle("Katalog"),
  description: `Katalog produk ${brand.name}.`,
  alternates: { canonical: "/katalog" },
};
```

Lakukan untuk `tentang`, `katalog`, `galeri-acara`, `faq`, `instansi`, `pesan-paket`, dan `kebijakan-privasi`.

- [ ] **Step 2: Tentang page**

- `PageIntro` memakai `brand.name`, `brand.description`, `brand.establishedYear`.
- Ganti paragraf sejarah dengan `brand.description` + `brand.tagline`.
- Ganti `values` lokal dengan `brand.values`.
- Ganti alamat/kontak dengan `settings.legal.address`, `settings.contact.*`.
- Ganti `Toko Roti Rapi`/`Kauman`/`1958` literal.
- Hapus nilai bakery-specific yang tidak ada di config.

- [ ] **Step 3: Ganti `font-serif` hardcoded dengan `font-body`**

Setelah `.font-body` ditambahkan di Task 2, ganti seluruh penggunaan `font-serif` pada body copy publik dan components dengan `font-body` agar tema Coffee benar-benar memakai Jost. Jangan mengganti `font-display` pada heading.

Cek daftar file:

```bash
rg -l "font-serif" app/\(public\) components
```

Target yang harus bersih: `components/gallery`, `components/layout/page-intro.tsx`, `components/layout/site-footer.tsx`, `components/home/hero-slider.tsx`, `components/catalog`, `components/catalog/product-grid.tsx`, `app/(public)/page.tsx`, `tentang`, `katalog`, `galeri-acara`, `faq`, `instansi`, `kebijakan-privasi`, `pesan-paket`.

- [ ] **Step 4: Katalog, galeri, FAQ**

- Judul memakai `brand.name`/`brand.shortName`.
- Gallery labels dari `brand.galleryLabels`, tetapi jangan import config di client component:
  - `GalleryGrid` dan `GalleryFilter` menerima prop `labels: Record<"TAMPAHAN" | "HANTARAN" | "PARCEL", string>`.
  - Halaman server (`galeri-acara` dan homepage) yang mengirim `brand.galleryLabels`.
  - Ganti `categoryLabels` lokal dengan prop tersebut.
- `CategoryChips` tetap memakai `category.name` dari DB.
- FAQ copy generik; schema tetap.
- Empty state mengganti “Toko Roti Rapi” dengan `brand.name`.

- [ ] **Step 5: Instansi dan paket acara**

- `instansi` memakai `brand.name`, `brand.establishedYear`, `brand.location`, `settings.legal.*`.
- Copy legal/pajak tidak boleh mengklaim status yang tidak ada di settings.
- Form RFQ tetap.
- `pesan-paket` memakai copy generik:
  - “Susun paket untuk acara Anda.”
  - “Pilih paket, isi detail acara, dan lihat estimasi biaya.”
- Tambahkan prop `pickupAddress` ke `PackageSimulator` dari `settings.legal.address`; ganti `Jl. Kauman No. 66, Semarang`.
- Tambahkan prop `typeLabels` ke `PackageSimulator` dari `brand.packageTypeLabels`; jangan import config di client component.
- Package type labels di admin memakai `brand.packageTypeLabels` (admin page server).

- [ ] **Step 6: Ganti label simulator dan admin paket**

- `components/simulator/package-simulator.tsx`: `typeLabels` dari `brand.packageTypeLabels`.
- `app/(admin)/admin/(dashboard)/paket/page.tsx` dan form: label jenis dari `brand.packageTypeLabels`.
- `app/(admin)/admin/(dashboard)/galeri/*`: label kategori dari `brand.galleryLabels`.

- [ ] **Step 7: Run lint, typecheck, build**

Run: `pnpm lint && pnpm typecheck && pnpm build`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add "app/(public)" components/catalog components/gallery components/simulator "app/(admin)/admin/(dashboard)/paket" "app/(admin)/admin/(dashboard)/galeri" components/opening-status.tsx app/globals.css
git commit -m "feat: replace public page copy with brand config"
```

---

### Task 6: Backend, WhatsApp, SEO, PDF, dan rate limit

**Files:**
- Modify: `lib/settings.ts`
- Modify: `lib/whatsapp.ts`
- Modify: `lib/price-list.ts`
- Modify: `lib/price-list-pdf.ts`
- Modify: `lib/rate-limit.ts`
- Modify: `components/seo/local-business-json-ld.tsx`
- Modify: `app/(public)/pesan-paket/actions.ts`
- Modify: `app/(public)/instansi/actions.ts`
- Modify: `app/(admin)/admin/(dashboard)/inbox/[id]/page.tsx`
- Modify: `app/(admin)/admin/login/page.tsx`
- Test: `tests/unit/whatsapp.test.ts`
- Test: `tests/unit/settings.test.ts`
- Test: `tests/unit/price-list.test.ts`

**Interfaces:**
- Produces: fungsi yang menerima `brandName`/`brand`; `DEFAULT_SETTINGS` dari `brand.defaults`.
- `buildInquiryMessage(input, businessName)`.
- `PriceListData.brandName`.

- [ ] **Step 1: Write/update failing tests**

```ts
// tests/unit/settings.test.ts
import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import { DEFAULT_SETTINGS } from "@/lib/settings";

describe("DEFAULT_SETTINGS", () => {
  it("uses brand defaults", () => {
    expect(DEFAULT_SETTINGS.contact.whatsapp).toBe(brand.defaults.contact.whatsapp);
    expect(DEFAULT_SETTINGS.legal.address).toBe(brand.defaults.legal.address);
  });
});
```

```ts
// tests/unit/whatsapp.test.ts
import { buildInquiryMessage } from "@/lib/whatsapp";

it("uses the provided business name", () => {
  const message = buildInquiryMessage(
    {
      code: "RR-20261204-AB12",
      customerName: "Rina",
      packageName: "Paket",
      tier: "A",
      quantity: 20,
      eventDate: "2026-12-20",
      eventTime: "09:00",
      method: "PICKUP",
      estimatedTotal: 200000,
    },
    "UMKM Demo",
  );
  expect(message).toContain("Halo UMKM Demo");
});
```

```ts
// tests/unit/price-list-pdf.test.ts
import { describe, expect, it } from "vitest";

import { renderPriceListPdf } from "@/lib/price-list-pdf";
import type { PriceListData } from "@/lib/price-list";

const data: PriceListData = {
  brandName: "UMKM Demo",
  version: "test",
  validFrom: "2026-12-04",
  validUntil: null,
  generatedAt: "2026-12-04T00:00:00.000Z",
  entity: "CV. Contoh",
  address: "Alamat contoh",
  phone: "0240000000",
  email: "halo@example.com",
  taxStatus: "Belum diatur",
  products: [
    {
      name: "Produk Contoh",
      category: "Contoh",
      unit: "pcs",
      priceMin: 10000,
      priceMax: null,
      priceNote: null,
      minOrder: 1,
      leadTimeDays: 0,
      taxStatus: "Belum diatur",
    },
  ],
  packages: [],
};

describe("renderPriceListPdf", () => {
  it("renders a PDF with the brand snapshot", async () => {
    const bytes = await renderPriceListPdf(data);
    expect(Buffer.from(bytes).subarray(0, 5).toString()).toBe("%PDF-");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm vitest run tests/unit/settings.test.ts tests/unit/whatsapp.test.ts tests/unit/price-list-pdf.test.ts`
Expected: FAIL pada signature/field yang belum ada.

- [ ] **Step 3: Update `lib/settings.ts`**

- Impor `brand` dan `SiteSettingsDefaults`.
- Ganti `DEFAULT_SETTINGS` menjadi:

```ts
export type SiteSettings = SiteSettingsDefaults & { hoursConfirmed: boolean };

export const DEFAULT_SETTINGS: SiteSettings = {
  ...brand.defaults,
  hoursConfirmed: false,
};
```

- Pertahankan `mergeSettings` dan `getSettings`; gunakan `brand.defaults` sebagai fallback.
- Re-export `SiteSettings` untuk kompatibilitas.

- [ ] **Step 4: Update WhatsApp and callers**

```ts
export function buildInquiryMessage(
  input: InquiryMessageInput,
  businessName: string,
): string {
  return [
    `Halo ${businessName}, saya ingin memesan.`,
    // ...sisanya tetap
  ].join("\n");
}
```

- `createInquiry` di `app/(public)/pesan-paket/actions.ts` memanggil `buildInquiryMessage(..., brand.name)`.
- `app/(public)/instansi/actions.ts` memakai `brand.name` pada pesan RFQ.
- `app/(admin)/admin/(dashboard)/inbox/[id]/page.tsx` memakai `brand.name`.
- `app/(admin)/admin/login/page.tsx` dipecah: page menjadi server component yang mengirim `brandName`, `logoSrc`, dan `logoAlt` ke `login-form.tsx` client component. Jangan import `brand` di client component.
- Test lama disesuaikan dengan parameter kedua.

- [ ] **Step 5: Update PDF and SEO**

- `PriceListData` tambah `brandName: string`.
- `buildPriceListData` isi `brandName: brand.name` dan hanya mengambil `PackageTemplate` jika `features.events`; jika events mati, `packages: []`.
- `renderPriceListPdf` ganti header `TOKO ROTI RAPI` menjadi `(data.brandName || data.entity).toUpperCase()` agar snapshot lama tetap aman.
- `doc.setTitle` memakai `data.brandName`.
- `local-business-json-ld.tsx` `name: brand.name` dan `"@type": brand.schemaType`.
- `lib/rate-limit.ts` prefix `rotirapi:ratelimit` menjadi `${brand.slug}:ratelimit`.

- [ ] **Step 6: Run tests, typecheck, build**

Run: `pnpm vitest run tests/unit/settings.test.ts tests/unit/whatsapp.test.ts tests/unit/price-list-pdf.test.ts`
Expected: PASS.

Run: `pnpm typecheck && pnpm build`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add lib app components
git commit -m "feat: make backend, WhatsApp, SEO, and PDF brand-aware"
```

---

### Task 7: Guard route publik, sitemap, dan halaman daftar harga mandiri

**Files:**
- Create: `app/(public)/daftar-harga/page.tsx`
- Modify: `app/(public)/pesan-paket/page.tsx`
- Modify: `app/(public)/instansi/page.tsx`
- Modify: `app/(public)/galeri-acara/page.tsx`
- Modify: `app/(public)/faq/page.tsx`
- Modify: `app/sitemap.ts`
- Test: `tests/e2e/features.spec.ts`

**Interfaces:**
- Consumes: `requireFeature`, `features`, `getActivePriceList`.
- Produces: route 404 saat flag mati; `/daftar-harga` bekerja tanpa B2B.

- [ ] **Step 1: Write failing E2E tests**

```ts
// tests/e2e/features.spec.ts
import { expect, test } from "@playwright/test";

test("daftar harga tersedia tanpa b2b", async ({ page }) => {
  await page.goto("/daftar-harga");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm playwright test tests/e2e/features.spec.ts`
Expected: FAIL karena route belum ada.

- [ ] **Step 3: Create `/daftar-harga`**

```tsx
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/layout/page-intro";
import { buttonVariants } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { features } from "@/lib/features";
import { getActivePriceList } from "@/lib/queries/price-lists";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: `Daftar Harga — ${brand.name}`,
  alternates: { canonical: "/daftar-harga" },
};

export default async function PriceListPage() {
  if (!features.priceList) notFound();

  const [priceList, settings] = await Promise.all([
    getActivePriceList(),
    getSettings(),
  ]);

  const active = priceList && !priceList.expired ? priceList : null;

  return (
    <>
      <PageIntro
        eyebrow="Daftar harga"
        title="Harga produk dan layanan."
        description={`Daftar harga resmi ${brand.name}. Harga dapat berubah; konfirmasi ketersediaan melalui admin.`}
      />
      <div className="mx-auto max-w-4xl px-5 py-10 lg:py-14">
        {active ? (
          <div className="border-border bg-surface border p-6">
            <p className="label-sans text-red">Versi {active.version}</p>
            <p className="text-muted-foreground mt-2 font-serif text-sm">
              Berlaku sejak {active.validFrom.toLocaleDateString("id-ID")}.
            </p>
            <a
              href={`/api/price-list/${active.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonVariants()} mt-5`}
            >
              Unduh PDF
            </a>
          </div>
        ) : (
          <div className="border-border bg-surface border p-6">
            <p className="font-display text-2xl">Daftar harga sedang diperbarui.</p>
            <p className="text-muted-foreground mt-2 font-serif text-sm">
              Hubungi admin untuk harga terbaru.
            </p>
            <a
              href={`https://wa.me/${settings.contact.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonVariants({ variant: "wa" })} mt-5`}
            >
              Hubungi admin
            </a>
          </div>
        )}
      </div>
    </>
  );
}
```

- [ ] **Step 4: Add route guards**

Di awal setiap page, sebelum query:

```ts
import { requireFeature } from "@/lib/features";

// /pesan-paket
requireFeature("events");

// /instansi
requireFeature("b2b");

// /galeri-acara
requireFeature("gallery");

// /faq
requireFeature("faq");
```

- [ ] **Step 5: Update sitemap**

```ts
import type { MetadataRoute } from "next";

import { features } from "@/lib/features";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const routes = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/katalog", priority: 0.9, changeFrequency: "weekly" as const },
    ...(features.events
      ? [{ path: "/pesan-paket", priority: 0.9, changeFrequency: "monthly" as const }]
      : []),
    ...(features.gallery
      ? [{ path: "/galeri-acara", priority: 0.8, changeFrequency: "weekly" as const }]
      : []),
    ...(features.b2b
      ? [{ path: "/instansi", priority: 0.8, changeFrequency: "monthly" as const }]
      : []),
    ...(features.priceList
      ? [{ path: "/daftar-harga", priority: 0.7, changeFrequency: "monthly" as const }]
      : []),
    { path: "/tentang", priority: 0.6, changeFrequency: "yearly" as const },
    ...(features.faq
      ? [{ path: "/faq", priority: 0.6, changeFrequency: "monthly" as const }]
      : []),
    { path: "/kebijakan-privasi", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  return routes.map((route) => ({
    url: `${base}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
```

- [ ] **Step 6: Run E2E, lint, typecheck**

Run: `pnpm playwright test tests/e2e/features.spec.ts`
Expected: PASS.

Run: `pnpm lint && pnpm typecheck`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add "app/(public)" app/sitemap.ts tests/e2e/features.spec.ts
git commit -m "feat: guard optional public routes and add price list page"
```

---

### Task 8: Admin mengikuti feature flags

**Files:**
- Modify: `app/(admin)/admin/(dashboard)/layout.tsx`
- Modify: `components/admin/admin-nav.tsx`
- Modify: `app/(admin)/admin/(dashboard)/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/paket/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/paket/[id]/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/paket/baru/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/kalender/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/kalender/[date]/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/harga/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/inbox/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/inbox/[id]/page.tsx`
- Modify: `app/(admin)/admin/(dashboard)/pengaturan/page.tsx`
- Test: `tests/unit/admin-nav.test.ts`

**Interfaces:**
- `AdminNav` menerima `features` dan `inboxEnabled`.
- `adminNavigation(features, inbox)` mengembalikan item.
- Halaman opsional memanggil `requireFeature`.

- [ ] **Step 1: Write failing unit test for admin nav**

```ts
// tests/unit/admin-nav.test.ts
import { describe, expect, it } from "vitest";

import { adminNavigation } from "@/lib/navigation";

describe("adminNavigation", () => {
  it("hides optional modules when disabled", () => {
    const items = adminNavigation(
      { events: false, b2b: false, priceList: false, gallery: false, faq: false, seasonal: false },
      false,
    );
    const labels = items.map((item) => item.label);
    expect(labels).toContain("Produk");
    expect(labels).not.toContain("Paket");
    expect(labels).not.toContain("Kalender");
    expect(labels).not.toContain("Inbox");
    expect(labels).not.toContain("Harga");
  });

  it("shows inbox when b2b is enabled", () => {
    const items = adminNavigation(
      { events: false, b2b: true, priceList: false, gallery: true, faq: true, seasonal: false },
      true,
    );
    expect(items.map((item) => item.label)).toContain("Inbox");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run tests/unit/admin-nav.test.ts`
Expected: FAIL karena `adminNavigation` belum ada.

- [ ] **Step 3: Implement `adminNavigation`**

Tambahkan di `lib/navigation.ts`:

```ts
export type AdminNavItem = {
  label: string;
  href: string;
  icon: "dashboard" | "products" | "packages" | "gallery" | "faq" | "categories" | "inbox" | "calendar" | "price" | "audit" | "settings";
};

export function adminNavigation(input: FeatureFlags, inbox: boolean): AdminNavItem[] {
  return [
    { label: "Dashboard", href: "/admin", icon: "dashboard" },
    { label: "Produk", href: "/admin/produk", icon: "products" },
    ...(input.events ? [{ label: "Paket", href: "/admin/paket", icon: "packages" as const }] : []),
    ...(input.gallery ? [{ label: "Galeri", href: "/admin/galeri", icon: "gallery" as const }] : []),
    ...(input.faq ? [{ label: "FAQ", href: "/admin/faq", icon: "faq" as const }] : []),
    { label: "Kategori", href: "/admin/kategori", icon: "categories" },
    ...(inbox ? [{ label: "Inbox", href: "/admin/inbox", icon: "inbox" as const }] : []),
    ...(input.events ? [{ label: "Kalender", href: "/admin/kalender", icon: "calendar" as const }] : []),
    ...(input.priceList ? [{ label: "Harga", href: "/admin/harga", icon: "price" as const }] : []),
    { label: "Audit", href: "/admin/audit", icon: "audit" },
    { label: "Pengaturan", href: "/admin/pengaturan", icon: "settings" },
  ];
}
```

- [ ] **Step 4: Update `AdminNav`**

- Terima props `items` atau `features`/`inboxEnabled`.
- Map ikon string ke komponen Lucide.
- Jangan render item `soon`.

- [ ] **Step 5: Update admin pages**

- `layout.tsx`: import `brand`, `features`, `inboxEnabled`; tampilkan `brand.name` dan `brand.logo.alt` di sidebar; panggil `adminNavigation(features, inboxEnabled())` dan pass hasilnya ke `AdminNav`.
- `paket/*`: `requireFeature("events")`.
- `kalender/*`: `requireFeature("events")`.
- `harga/page.tsx`: `requireFeature("priceList")`; ganti tautan “Layanan Instansi” ke `/daftar-harga` karena halaman itu tidak bergantung pada `b2b`.
- `inbox/*`: if `!inboxEnabled()` `notFound()`.
- `pengaturan/page.tsx`: render seasonal section only if `features.seasonal`.
- `kategori/page.tsx`: hide seasonal toggle if `features.seasonal` false.
- `dashboard/page.tsx`: build stats conditionally:
  - Produk always.
  - Inquiry/RFQ only if `inboxEnabled`.
  - Tanggal penuh only if `events`.
  - Harga link/card only if `priceList`.
  - Query only enabled data.

- [ ] **Step 6: Guard admin actions**

- `paket/actions.ts`, `kalender/actions.ts`, `harga/actions.ts`: call `requireFeature` at start.
- `pengaturan/actions.ts`: reject `section === "seasonal"` if `!features.seasonal`.
- `kategori/actions.ts`: reject seasonal toggle if `!features.seasonal`.

- [ ] **Step 7: Run test, typecheck, build**

Run: `pnpm vitest run tests/unit/admin-nav.test.ts`
Expected: PASS.

Run: `pnpm typecheck && pnpm build`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add "app/(admin)" components/admin lib/navigation.ts tests/unit/admin-nav.test.ts
git commit -m "feat: make admin navigation and routes feature-aware"
```

---

### Task 9: Seed, demo netral, dan contoh Toko Roti Rapi

**Files:**
- Create: `prisma/seed-demo.ts`
- Create: `config/examples/toko-roti-rapi.ts`
- Create: `scripts/generate-demo-assets.mjs`
- Modify: `prisma/seed.ts`
- Modify: `package.json`
- Test: manual commands + `tests/unit/seed-config.test.ts`

**Interfaces:**
- `prisma/seed.ts` memakai `brand.defaults`; tidak membuat produk.
- `seed-demo` membuat kategori, produk, paket, galeri, FAQ contoh.
- `generate-demo-assets` membuat `/public/brand/*` netral.

- [ ] **Step 1: Refactor `prisma/seed.ts`**

- Impor `brand`.
- Ganti objek `settings` hardcoded dengan `brand.defaults`.
- Ganti `hoursConfirmed` menjadi false.
- Pertahankan upsert admin.
- Hapus seed kategori bakery hardcoded; kategori demo hanya dari `seed-demo`.
- Ganti fallback admin email menjadi `admin@umkm.local`.
- Ubah default database di `prisma.config.ts` menjadi `umkm_template`.
- Ubah default database di `docker-compose.yml` menjadi `umkm_template`.

- [ ] **Step 2: Add demo seed**

`prisma/seed-demo.ts` membuat:
- 4 kategori generik: `produk`, `kemasan`, `acara`, `musiman`.
- 4 produk contoh dengan harga integer dan gambar placeholder.
- 2 paket contoh (`SNACK_BOX`/`NASI_BOX` tier `Contoh`).
- 2 galeri contoh.
- 2 FAQ contoh.
- Semua memakai `imageUrl` dari `/brand/hero/hero-*.webp`.
- Jangan membuat inquiry/price list.

- [ ] **Step 3: Add Toko Roti Rapi example config**

`config/examples/toko-roti-rapi.ts` mengekspor `tokoRotiRapiBrand` dengan identitas, hero, trust items, values, labels, dan defaults Toko. File ini tidak diimpor oleh aplikasi; hanya referensi.

- [ ] **Step 4: Create placeholder assets script**

`scripts/generate-demo-assets.mjs` memakai `sharp` untuk membuat:
- `public/brand/logo.webp` 512×512
- `public/brand/og.webp` 1200×630
- `public/brand/hero/hero-1.webp`, `hero-2.webp`, `hero-3.webp` 1200×1200

Gunakan SVG netral (warna `#4A2C1D`, `#FBF5EA`, `#9E3B2E`) tanpa nama brand nyata. Contoh SVG:

```js
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200">
  <rect width="1200" height="1200" fill="#F3E7D3"/>
  <circle cx="600" cy="520" r="280" fill="#4A2C1D"/>
  <rect x="420" y="780" width="360" height="24" fill="#9E3B2E"/>
</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile("public/brand/hero/hero-1.webp");
```

- [ ] **Step 5: Add scripts**

```json
{
  "scripts": {
    "db:seed:demo": "tsx prisma/seed-demo.ts",
    "assets:demo": "node scripts/generate-demo-assets.mjs"
  }
}
```

- [ ] **Step 6: Run commands**

Run: `pnpm assets:demo`
Expected: file baru di `public/brand/`.

Run: `pnpm db:seed`
Expected: admin + settings dari brand, tanpa produk.

Run: `pnpm db:seed:demo`
Expected: kategori/produk/paket/galeri/FAQ contoh bertambah.

- [ ] **Step 7: Commit**

```bash
git add prisma prisma.config.ts docker-compose.yml scripts package.json public/brand config/examples
git commit -m "feat: seed template demo and neutral brand assets"
```

---

### Task 10: Dokumentasi, leak check, dan validasi akhir

**Files:**
- Create: `scripts/check-brand-leaks.mjs`
- Create: `docs/BRANDING.md`
- Create: `docs/MODULES.md`
- Create: `docs/DEPLOY.md`
- Modify: `README.md`
- Modify: `AGENTS.md`
- Modify: `.github/workflows/ci.yml`
- Modify: `package.json`
- Modify: `.env.example`
- Modify: `tests/e2e/features.spec.ts`
- Modify: `tests/e2e/brand.spec.ts`
- Create: `tests/e2e/core.spec.ts`
- Create: `tests/e2e/price-list.spec.ts`
- Create: `playwright.core.config.ts`
- Create: `playwright.price.config.ts`

**Interfaces:**
- Script `check-brand-leaks` keluar dengan kode 1 jika menemukan string brand lama di `app`, `components`, `lib`, `prisma`.
- README quickstart.

- [ ] **Step 1: Write leak check**

```js
// scripts/check-brand-leaks.mjs
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["app", "components", "lib", "prisma"];
const forbidden = [/Toko Roti Rapi/i, /Kauman/i, /rotirapi/i, /sejak 1958/i];
const allow = [/config\/examples/, /node_modules/, /\.next/];
const hits = [];

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (allow.some((pattern) => pattern.test(path))) continue;
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(ts|tsx|js|mjs|prisma)$/.test(path)) {
      const text = readFileSync(path, "utf8");
      for (const pattern of forbidden) {
        if (pattern.test(text)) hits.push(`${path}: ${pattern}`);
      }
    }
  }
}

for (const root of roots) walk(root);
if (hits.length > 0) {
  console.error(hits.join("\n"));
  process.exit(1);
}
console.log("No brand leaks found.");
```

- [ ] **Step 2: Add script to package.json and CI**

```json
"check:brand": "node scripts/check-brand-leaks.mjs"
```

CI step setelah `pnpm typecheck`:

```yaml
- run: pnpm check:brand
```

- [ ] **Step 3: Write docs**

`docs/BRANDING.md` berisi:
- Cara mengedit `config/brand.ts`.
- Struktur aset `public/brand/`.
- Tiga tema dan token.
- Cara mengganti font? (tidak didukung tanpa mengubah kode).
- Checklist kontras.

`docs/MODULES.md` berisi:
- Tabel flag.
- Route yang aktif/mati.
- Cara override env.
- Efek pada nav, sitemap, admin.

`docs/DEPLOY.md` berisi:
- Clone repo.
- `.env.local`.
- `pnpm install`.
- `pnpm db:migrate && pnpm db:seed`.
- `pnpm assets:demo` (opsional).
- `pnpm build`.
- Deploy Vercel + Postgres.
- Seed admin credentials.
- Cara membuat instance UMKM baru.

`README.md`:
- Nama template, status, quickstart 15 menit.
- Perintah `pnpm dev`, `db:seed`, `db:seed:demo`, `check:brand`.
- Tautan docs.
- Catatan tidak multi-tenant.

`AGENTS.md`:
- Ganti aturan khusus Toko Roti Rapi dengan aturan template.
- Tambahkan larangan hardcode identitas brand di luar config/examples.

Reorganisasi dokumen instance:
- Pindahkan `prd_website_toko_roti_rapi.md`, `TODO.md`, `PANDUAN-ADMIN.md`, `architecture.md`, `frontend.md`, `backend.md`, `design-references.md` ke `docs/examples/toko-roti-rapi/`.
- `design.md` tetap di root sebagai design system template; hapus klaim khusus Toko Roti Rapi atau jadikan contoh pada bagian revisi.
- Perbarui tautan README dan AGENTS ke lokasi baru.

Konfigurasi instance:
- `package.json` name menjadi `umkm-template`.
- `.env.example` gunakan `admin@umkm.local`, `no-reply@example.com`, dan database `umkm_template`.
- `README` mencantumkan kredensial seed default dan peringatan menggantinya.

- [ ] **Step 4: Add core-only and price-list E2E configs**

`playwright.core.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "core.spec.ts",
  use: { baseURL: "http://127.0.0.1:3100" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev --port 3100",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    env: {
      FEATURE_EVENTS: "false",
      FEATURE_B2B: "false",
      FEATURE_PRICE_LIST: "false",
      FEATURE_GALLERY: "false",
      FEATURE_FAQ: "false",
      FEATURE_SEASONAL: "false",
    },
  },
});
```

`tests/e2e/core.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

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

test("core tetap berjalan", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/katalog");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
```

`playwright.price.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "price-list.spec.ts",
  use: { baseURL: "http://127.0.0.1:3101" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev --port 3101",
    url: "http://127.0.0.1:3101",
    reuseExistingServer: false,
    env: {
      FEATURE_EVENTS: "false",
      FEATURE_B2B: "false",
      FEATURE_PRICE_LIST: "true",
      FEATURE_GALLERY: "false",
      FEATURE_FAQ: "false",
      FEATURE_SEASONAL: "false",
    },
  },
});
```

`tests/e2e/price-list.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("price list aktif tanpa b2b", async ({ page }) => {
  const price = await page.goto("/daftar-harga");
  expect(price?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const b2b = await page.goto("/instansi");
  expect(b2b?.status()).toBe(404);
});
```

Tambahkan script:

```json
"test:e2e:core": "playwright test -c playwright.core.config.ts",
"test:e2e:price": "playwright test -c playwright.price.config.ts"
```

- [ ] **Step 5: Run leak check**

Run: `pnpm check:brand`
Expected: PASS (setelah semua string brand diekstrak).

Jika gagal, perbaiki file yang dilaporkan; jangan menambahkan allowlist untuk kode aplikasi.

- [ ] **Step 6: Final verification**

Run:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm test:e2e:core
pnpm test:e2e:price
pnpm build
pnpm audit --prod
```

Expected: semua PASS.

- [ ] **Step 7: Commit**

```bash
git add README.md AGENTS.md .env.example docs scripts package.json .github tests
git commit -m "docs: add template setup guide and brand leak check"
```

---

## Self-Review Checklist

- [ ] Setiap requirement spec punya task.
- [ ] Tidak ada `TODO`/`TBD`/placeholder implementation.
- [ ] Nama fungsi dan tipe konsisten antar task.
- [ ] Semua route opsional punya guard dan nav filtering.
- [ ] Price list independen dari B2B.
- [ ] Inbox derivasi `events || b2b` diterapkan di nav, route, dashboard.
- [ ] Tiga tema memakai font yang sama dan lolos kontras.
- [ ] Seed tidak membuat produk palsu secara default.
- [ ] Leak check tidak memakai allowlist untuk kode aplikasi.
- [ ] E2E mencakup brand, fitur, dan price list tanpa B2B.
