"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";
import { brand } from "@/lib/brand";
import { getAvailability, CAPACITY_STATUSES } from "@/lib/capacity";
import { evaluateAvailability } from "@/lib/capacity-rules";
import { jakartaDateString, toDbDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import { sendInquiryNotification } from "@/lib/email";
import { requireFeature } from "@/lib/features";
import { formatDateId, formatRupiah } from "@/lib/format";
import { generateInquiryCode } from "@/lib/inquiry-code";
import { estimatePackage } from "@/lib/pricing";
import { CONSENT_VERSION } from "@/lib/privacy";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import {
  inquirySchema,
  type InquiryActionState,
} from "@/lib/validations/inquiry";
import { buildInquiryMessage, buildWaUrl } from "@/lib/whatsapp";

const PREFERENCE_LABELS = {
  MANIS: "Manis",
  GURIH: "Gurih",
  SEIMBANG: "Seimbang",
} as const;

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

function detailObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

const availabilityInput = z.object({
  packageId: z.coerce.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  quantity: z.coerce.number().int().min(1).max(10_000).default(1),
});

export async function checkAvailabilityAction(raw: unknown) {
  requireFeature("events");

  const parsed = availabilityInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false as const, message: "Tanggal atau jumlah tidak valid." };
  }

  const pkg = await getDb().packageTemplate.findFirst({
    where: { id: parsed.data.packageId, isActive: true },
    select: { leadTimeDays: true, maxOrderQuantity: true, minOrder: true },
  });

  if (!pkg) {
    return { ok: false as const, message: "Paket tidak tersedia." };
  }

  if (
    pkg.maxOrderQuantity !== null &&
    parsed.data.quantity > pkg.maxOrderQuantity
  ) {
    return {
      ok: false as const,
      message: `Maksimal ${pkg.maxOrderQuantity} dus per pesanan.`,
    };
  }

  const availability = await getAvailability({
    date: parsed.data.date,
    quantity: Math.max(parsed.data.quantity, pkg.minOrder),
    leadTimeDays: pkg.leadTimeDays,
    includeAlternatives: true,
  });

  return { ok: true as const, availability };
}

export async function createInquiry(
  _previousState: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  requireFeature("events");

  if (String(formData.get("website") ?? "").trim().length > 0) {
    return { message: "Permintaan tidak dapat diproses." };
  }

  const requestHeaders = await headers();
  const ip = getClientIp(requestHeaders);
  const limit = await checkRateLimit({
    key: `inquiry:${ip}`,
    limit: 5,
    windowSeconds: 600,
  });
  if (!limit.success) {
    return {
      message:
        "Terlalu banyak permintaan dari jaringan ini. Coba lagi beberapa menit lagi.",
    };
  }

  const parsed = inquirySchema.safeParse({
    clientToken: formData.get("clientToken"),
    packageId: formData.get("packageId"),
    quantity: formData.get("quantity"),
    eventDate: formData.get("eventDate"),
    eventTime: formData.get("eventTime"),
    method: formData.get("method"),
    address: formData.get("address") ?? undefined,
    customerName: formData.get("customerName"),
    phone: String(formData.get("phone") ?? "").replace(/[\s-]/g, ""),
    preference: formData.get("preference"),
    withDrink: formData.get("withDrink") === "on",
    notes: formData.get("notes") ?? undefined,
    consent: formData.get("consent") === "on" ? true : undefined,
    website: formData.get("website") ?? undefined,
  });

  if (!parsed.success) {
    return {
      message: "Periksa kembali data pesanan.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const input = parsed.data;
  if (input.eventTime < "06:00" || input.eventTime > "21:00") {
    return {
      message: "Jam acara harus antara 06.00 dan 21.00 WIB.",
      fieldErrors: { eventTime: "Pilih jam antara 06.00 dan 21.00." },
    };
  }

  const db = getDb();
  const settings = await getSettings();

  const existing = await db.inquiry.findUnique({
    where: { clientToken: input.clientToken },
  });
  if (existing) {
    return rebuildSuccess(existing, settings.contact.whatsapp);
  }

  const pkg = await db.packageTemplate.findFirst({
    where: { id: input.packageId, isActive: true },
  });
  if (!pkg) {
    return { message: "Paket tidak tersedia. Pilih paket lain." };
  }

  if (input.quantity < pkg.minOrder) {
    return {
      message: `Minimal pesanan ${pkg.minOrder} dus untuk paket ini.`,
      fieldErrors: { quantity: `Minimal ${pkg.minOrder} dus.` },
    };
  }

  if (pkg.maxOrderQuantity !== null && input.quantity > pkg.maxOrderQuantity) {
    return {
      message: `Maksimal ${pkg.maxOrderQuantity} dus per pesanan.`,
      fieldErrors: { quantity: `Maksimal ${pkg.maxOrderQuantity} dus.` },
    };
  }

  const estimate = estimatePackage({
    basePrice: pkg.basePrice,
    quantity: input.quantity,
    includesPackaging: pkg.includesPackaging,
    packagingPrice: pkg.packagingPrice,
    includesDrink: pkg.includesDrink,
    drinkPrice: pkg.drinkPrice,
    withDrink: input.withDrink,
  });

  const today = jakartaDateString();
  const code = generateInquiryCode();
  let created;

  try {
    created = await db.$transaction(
      async (tx) => {
        const [calendar, usage] = await Promise.all([
          tx.productionCalendar.findUnique({
            where: { date: toDbDate(input.eventDate) },
          }),
          tx.inquiry.aggregate({
            where: {
              eventDate: toDbDate(input.eventDate),
              status: { in: [...CAPACITY_STATUSES] },
            },
            _sum: { quantity: true },
          }),
        ]);

        const maxBoxes =
          calendar?.maxBoxes ?? settings.capacity.defaultMaxBoxes;
        const availability = evaluateAvailability({
          date: input.eventDate,
          today,
          leadTimeDays: pkg.leadTimeDays,
          quantity: input.quantity,
          isClosed: calendar?.isClosed ?? false,
          maxBoxes,
          usedBoxes: usage._sum.quantity ?? 0,
          cutOffAt: calendar?.cutOffAt ?? null,
        });

        if (!availability.available) {
          throw new CapacityError(availability.reason ?? "FULL", {
            minDate: availability.minDate,
            remaining: availability.remaining,
          });
        }

        return tx.inquiry.create({
          data: {
            code,
            clientToken: input.clientToken,
            customerName: input.customerName,
            phone: input.phone,
            type: "CUSTOM_BOX",
            status: "NEW",
            eventDate: toDbDate(input.eventDate),
            eventTime: input.eventTime,
            method: input.method,
            address:
              input.method === "DELIVERY" ? (input.address ?? null) : null,
            quantity: input.quantity,
            estimatedTotal: estimate.total,
            consentAt: new Date(),
            consentVersion: CONSENT_VERSION,
            details: {
              packageId: pkg.id,
              packageName: pkg.name,
              tier: pkg.tier,
              packageType: pkg.type,
              preference: input.preference,
              preferenceLabel: PREFERENCE_LABELS[input.preference],
              withDrink: input.withDrink,
              compositionNote: pkg.compositionNote,
              includesPackaging: pkg.includesPackaging,
              packagingPrice: pkg.packagingPrice,
              includesDrink: pkg.includesDrink,
              drinkPrice: pkg.drinkPrice,
              unitPrice: estimate.unitPrice,
              subtotal: estimate.subtotal,
              packagingTotal: estimate.packagingTotal,
              drinkTotal: estimate.drinkTotal,
              total: estimate.total,
              notes: input.notes ?? null,
            } satisfies Prisma.InputJsonValue,
          },
        });
      },
      { isolationLevel: "Serializable", timeout: 15_000 },
    );
  } catch (error) {
    if (error instanceof CapacityError) {
      const messages: Record<string, string> = {
        LEAD_TIME: `Tanggal terlalu dekat. Pilih tanggal mulai ${formatDateId(error.details.minDate)}.`,
        CLOSED: "Tanggal tersebut ditutup untuk pesanan.",
        CUT_OFF: "Batas pemesanan tanggal tersebut sudah lewat.",
        FULL: "Kapasitas tanggal tersebut tidak mencukupi. Pilih tanggal lain.",
      };
      return {
        message: messages[error.reason] ?? "Tanggal tidak tersedia.",
        fieldErrors: {
          eventDate: messages[error.reason] ?? "Pilih tanggal lain.",
        },
      };
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2034"
    ) {
      return {
        message:
          "Tanggal ini sedang dipesan pengguna lain. Coba kirim sekali lagi atau pilih tanggal lain.",
        fieldErrors: {
          eventDate: "Terjadi perubahan kapasitas bersamaan. Coba lagi.",
        },
      };
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      const duplicate = await db.inquiry.findUnique({
        where: { clientToken: input.clientToken },
      });
      if (duplicate)
        return rebuildSuccess(duplicate, settings.contact.whatsapp);
      return {
        message: "Pesanan bentrok dengan data lain. Coba kirim sekali lagi.",
      };
    }

    console.error("createInquiry failed", error);
    return {
      message:
        "Pesanan gagal disimpan. Periksa koneksi Anda lalu coba lagi, atau hubungi admin via WhatsApp.",
    };
  }

  updateTag("inquiries");

  const waUrl = buildWaUrl(
    settings.contact.whatsapp,
    buildInquiryMessage(
      {
        code: created.code,
        customerName: created.customerName,
        packageName: pkg.name,
        tier: pkg.tier,
        quantity: input.quantity,
        eventDate: input.eventDate,
        eventTime: input.eventTime,
        method: input.method,
        address: input.address ?? null,
        estimatedTotal: estimate.total,
        notes: input.notes ?? null,
      },
      brand.name,
    ),
  );

  void sendInquiryNotification({
    code: created.code,
    kind: "PESANAN PAKET",
    name: created.customerName,
    phone: created.phone,
    summary: `${pkg.name} (${pkg.tier}) — ${input.quantity} dus, ${formatDateId(input.eventDate)} ${input.eventTime}, estimasi ${formatRupiah(estimate.total)}`,
  });

  return {
    ok: true,
    code: created.code,
    waUrl,
    message: `Pesanan Anda sudah kami catat dengan kode ${created.code}.`,
  };
}

class CapacityError extends Error {
  constructor(
    public reason: string,
    public details: { minDate: string; remaining: number | null },
  ) {
    super(reason);
  }
}

function rebuildSuccess(
  inquiry: {
    code: string;
    customerName: string;
    phone: string;
    eventDate: Date | null;
    eventTime: string | null;
    method: "PICKUP" | "DELIVERY" | null;
    address: string | null;
    quantity: number | null;
    estimatedTotal: number | null;
    details: unknown;
  },
  whatsapp: string,
): InquiryActionState {
  const details = detailObject(inquiry.details);
  const eventDate = inquiry.eventDate
    ? inquiry.eventDate.toISOString().slice(0, 10)
    : "";

  const waUrl = buildWaUrl(
    whatsapp,
    buildInquiryMessage(
      {
        code: inquiry.code,
        customerName: inquiry.customerName,
        packageName: String(details.packageName ?? "Paket acara"),
        tier: String(details.tier ?? "-"),
        quantity: inquiry.quantity ?? 0,
        eventDate,
        eventTime: inquiry.eventTime ?? "-",
        method: inquiry.method ?? "PICKUP",
        address: inquiry.address,
        estimatedTotal: inquiry.estimatedTotal ?? 0,
        notes: typeof details.notes === "string" ? details.notes : null,
      },
      brand.name,
    ),
  );

  return {
    ok: true,
    code: inquiry.code,
    waUrl,
    message: `Pesanan Anda sudah kami catat dengan kode ${inquiry.code}.`,
  };
}
