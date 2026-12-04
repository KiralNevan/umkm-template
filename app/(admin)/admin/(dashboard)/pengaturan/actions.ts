"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import type { Prisma } from "@/generated/prisma/client";
import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { getDb } from "@/lib/db";
import { requireFeature } from "@/lib/features";
import { DAY_KEYS } from "@/lib/settings";
import {
  capacitySchema,
  contactSchema,
  hoursSchema,
  legalSchema,
  linksSchema,
  paymentsSchema,
  seasonalSchema,
  type SettingsActionState,
} from "@/lib/validations/settings";

function toFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export async function updateSettings(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const session = await requireAdminSession();
  const section = String(formData.get("section") ?? "");
  const db = getDb();

  let key = "";
  let value: Prisma.InputJsonValue = {};
  let extra: { key: string; value: Prisma.InputJsonValue } | null = null;
  let revalidateCatalogue = false;

  if (section === "contact") {
    const parsed = contactSchema.safeParse({
      whatsapp: formData.get("whatsapp") ?? "",
      phone: formData.get("phone") ?? "",
      email: formData.get("email") ?? "",
    });
    if (!parsed.success) {
      return {
        message: "Periksa data kontak.",
        fieldErrors: toFieldErrors(parsed.error.issues),
      };
    }
    key = "contact";
    value = parsed.data;
  } else if (section === "hours") {
    const days = Object.fromEntries(
      DAY_KEYS.map((day) => [
        day,
        {
          open: String(formData.get(`${day}Open`) ?? "06:30"),
          close: String(formData.get(`${day}Close`) ?? "14:30"),
          closed: formData.get(`${day}Closed`) === "on",
        },
      ]),
    );
    const parsed = hoursSchema.safeParse({
      ...days,
      confirmed: formData.get("hoursConfirmed") === "on",
    });
    if (!parsed.success) {
      return {
        message: "Periksa jam operasional.",
        fieldErrors: toFieldErrors(parsed.error.issues),
      };
    }
    const { confirmed, ...hours } = parsed.data;
    key = "hours";
    value = hours;
    extra = { key: "hoursConfirmed", value: confirmed };
  } else if (section === "links") {
    const parsed = linksSchema.safeParse({
      grabFood: formData.get("grabFood") ?? "",
      belaPengadaan: formData.get("belaPengadaan") ?? "",
      instagram: formData.get("instagram") ?? "",
      tiktok: formData.get("tiktok") ?? "",
      maps: formData.get("maps") ?? "",
    });
    if (!parsed.success) {
      return {
        message: "Periksa tautan eksternal.",
        fieldErrors: toFieldErrors(parsed.error.issues),
      };
    }
    key = "links";
    value = parsed.data;
  } else if (section === "seasonal") {
    requireFeature("seasonal");
    const parsed = seasonalSchema.safeParse({
      active: formData.get("active") === "on",
      label: formData.get("label") ?? "",
      note: formData.get("note") ?? "",
    });
    if (!parsed.success) {
      return {
        message: "Periksa pengaturan musiman.",
        fieldErrors: toFieldErrors(parsed.error.issues),
      };
    }
    key = "seasonal";
    value = parsed.data;
    revalidateCatalogue = true;
  } else if (section === "capacity") {
    const parsed = capacitySchema.safeParse({
      defaultMaxBoxes: formData.get("defaultMaxBoxes") ?? "",
      confirmed: formData.get("confirmed") === "on",
    });
    if (!parsed.success) {
      return {
        message: "Periksa kapasitas default.",
        fieldErrors: toFieldErrors(parsed.error.issues),
      };
    }
    key = "capacity";
    value = {
      defaultMaxBoxes: parsed.data.defaultMaxBoxes ?? null,
      confirmed: parsed.data.confirmed,
    };
  } else if (section === "legal") {
    const parsed = legalSchema.safeParse({
      entity: formData.get("entity") ?? "",
      taxStatus: formData.get("taxStatus") ?? "",
      address: formData.get("address") ?? "",
    });
    if (!parsed.success) {
      return {
        message: "Periksa data legal.",
        fieldErrors: toFieldErrors(parsed.error.issues),
      };
    }
    key = "legal";
    value = parsed.data;
  } else if (section === "payments") {
    const parsed = paymentsSchema.safeParse(
      formData.getAll("payments").map(String),
    );
    if (!parsed.success) {
      return {
        message: "Pilih minimal satu metode pembayaran.",
        fieldErrors: { payments: "Pilih minimal satu metode." },
      };
    }
    key = "payments";
    value = parsed.data;
  } else {
    return { message: "Bagian pengaturan tidak dikenal." };
  }

  try {
    if (extra) {
      await db.$transaction([
        db.siteSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
        db.siteSetting.upsert({
          where: { key: extra.key },
          update: { value: extra.value },
          create: { key: extra.key, value: extra.value },
        }),
      ]);
    } else {
      await db.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }
  } catch {
    return { message: "Pengaturan gagal disimpan. Coba lagi." };
  }

  await logAudit({
    userId: Number(session.user.id),
    entity: "SiteSetting",
    entityId: key,
    action: "UPDATE",
    diff: { section },
  });

  updateTag("settings");
  updateTag("home");
  if (revalidateCatalogue) {
    updateTag("categories");
    updateTag("products");
  }

  redirect(`/admin/pengaturan?saved=${section}`);
}
