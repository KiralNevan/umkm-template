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

export const themeFeatureDefaults: Record<ThemeName, FeatureFlags> = {
  artisan: {
    events: true,
    b2b: true,
    priceList: true,
    gallery: true,
    faq: true,
    seasonal: true,
  },
  coffee: {
    events: false,
    b2b: false,
    priceList: true,
    gallery: true,
    faq: true,
    seasonal: false,
  },
  boutique: {
    events: false,
    b2b: false,
    priceList: true,
    gallery: true,
    faq: true,
    seasonal: false,
  },
};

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
  schemaType: z.enum(["LocalBusiness", "Bakery", "CafeOrCoffeeShop", "Store"]),
  features: featureFlagsSchema,
  heroSlides: z.array(heroSlideSchema).min(1),
  trustItems: z
    .array(z.object({ icon: z.enum(TRUST_ICONS), label: z.string().min(1) }))
    .min(1),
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

export const brandInputSchema = brandConfigSchema.extend({
  features: featureFlagsSchema.partial().optional(),
});
export type BrandInput = z.infer<typeof brandInputSchema>;

export function defineBrand(input: BrandInput): BrandConfig {
  const parsed = brandInputSchema.parse(input);

  return brandConfigSchema.parse({
    ...parsed,
    features: {
      ...themeFeatureDefaults[parsed.theme],
      ...parsed.features,
    },
  });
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
