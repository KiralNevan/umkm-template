import { cacheTag } from "next/cache";

import { brand } from "@/config/brand";
import type { SiteSettingsDefaults } from "@/config/types";
import { getDb } from "@/lib/db";

export const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type DayKey = (typeof DAY_KEYS)[number];

export type DayHours = {
  open: string;
  close: string;
  closed: boolean;
};

export type SeasonalSettings = {
  active: boolean;
  label: string;
  note: string;
};

export type SiteSettings = SiteSettingsDefaults & {
  hoursConfirmed: boolean;
  seasonal: SeasonalSettings;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  ...brand.defaults,
  hoursConfirmed: false,
  seasonal: {
    active: false,
    label: "",
    note: "",
  },
};

function asObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asNumberOrNull(
  value: unknown,
  fallback: number | null,
): number | null {
  if (value === undefined) return fallback;
  if (value === null) return null;
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

export function mergeSettings(values: Record<string, unknown>): SiteSettings {
  const contact = asObject(values.contact);
  const hours = asObject(values.hours);
  const links = asObject(values.links);
  const seasonal = asObject(values.seasonal);
  const capacity = asObject(values.capacity);
  const legal = asObject(values.legal);

  return {
    contact: {
      whatsapp: asString(contact.whatsapp, DEFAULT_SETTINGS.contact.whatsapp),
      phone: asString(contact.phone, DEFAULT_SETTINGS.contact.phone),
      email: asString(contact.email, DEFAULT_SETTINGS.contact.email),
    },
    hours: Object.fromEntries(
      DAY_KEYS.map((day) => {
        const value = asObject(hours[day]);
        const fallback = DEFAULT_SETTINGS.hours[day];
        return [
          day,
          {
            open: asString(value.open, fallback.open),
            close: asString(value.close, fallback.close),
            closed: asBoolean(value.closed, fallback.closed),
          },
        ];
      }),
    ) as Record<DayKey, DayHours>,
    hoursConfirmed: asBoolean(values.hoursConfirmed, false),
    links: {
      grabFood: asString(links.grabFood, DEFAULT_SETTINGS.links.grabFood),
      belaPengadaan: asString(
        links.belaPengadaan,
        DEFAULT_SETTINGS.links.belaPengadaan,
      ),
      instagram: asString(links.instagram, DEFAULT_SETTINGS.links.instagram),
      tiktok: asString(links.tiktok, DEFAULT_SETTINGS.links.tiktok),
      maps: asString(links.maps, DEFAULT_SETTINGS.links.maps),
    },
    seasonal: {
      active: asBoolean(seasonal.active, false),
      label: asString(seasonal.label, DEFAULT_SETTINGS.seasonal.label),
      note: asString(seasonal.note, DEFAULT_SETTINGS.seasonal.note),
    },
    capacity: {
      defaultMaxBoxes: asNumberOrNull(
        capacity.defaultMaxBoxes,
        DEFAULT_SETTINGS.capacity.defaultMaxBoxes,
      ),
      confirmed: asBoolean(
        capacity.confirmed,
        DEFAULT_SETTINGS.capacity.confirmed,
      ),
    },
    payments: Array.isArray(values.payments)
      ? values.payments.filter(
          (value): value is string => typeof value === "string",
        )
      : DEFAULT_SETTINGS.payments,
    legal: {
      entity: asString(legal.entity, DEFAULT_SETTINGS.legal.entity),
      taxStatus: asString(legal.taxStatus, DEFAULT_SETTINGS.legal.taxStatus),
      address: asString(legal.address, DEFAULT_SETTINGS.legal.address),
    },
  };
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("settings");

  try {
    const rows = await getDb().siteSetting.findMany();
    const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));
    return mergeSettings(values);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function hoursSummary(hours: SiteSettings["hours"]): string {
  const openDays = DAY_KEYS.map((day) => hours[day]).filter(
    (day) => !day.closed,
  );
  if (openDays.length === 0) return "Jam operasional belum diatur";
  return `Buka mulai ${openDays[0].open} WIB`;
}
