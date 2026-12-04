"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { CAPACITY_STATUSES } from "@/lib/capacity";
import { jakartaDateTimeToUtc, toDbDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import { requireFeature } from "@/lib/features";
import {
  calendarDateSchema,
  type CalendarActionState,
} from "@/lib/validations/calendar";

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

export async function saveCalendarDate(
  _previousState: CalendarActionState,
  formData: FormData,
): Promise<CalendarActionState> {
  requireFeature("events");
  const session = await requireAdminSession();
  const parsed = calendarDateSchema.safeParse({
    date: formData.get("date"),
    maxBoxes: formData.get("maxBoxes"),
    isClosed: formData.get("isClosed") === "on",
    cutOffAt: formData.get("cutOffAt") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return {
      message: "Periksa kembali data tanggal.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const { date, maxBoxes, isClosed, cutOffAt, notes } = parsed.data;
  const db = getDb();
  const cutOff = cutOffAt ? jakartaDateTimeToUtc(cutOffAt) : null;

  if (cutOff && Number.isNaN(cutOff.getTime())) {
    return {
      message: "Waktu cut-off tidak valid.",
      fieldErrors: { cutOffAt: "Gunakan tanggal dan jam yang valid." },
    };
  }

  const [existing, usage] = await Promise.all([
    db.productionCalendar.findUnique({ where: { date: toDbDate(date) } }),
    db.inquiry.aggregate({
      where: {
        eventDate: toDbDate(date),
        status: { in: [...CAPACITY_STATUSES] },
      },
      _sum: { quantity: true },
    }),
  ]);
  const used = usage._sum.quantity ?? 0;

  try {
    await db.productionCalendar.upsert({
      where: { date: toDbDate(date) },
      update: {
        maxBoxes,
        isClosed,
        cutOffAt: cutOff,
        notes: notes ?? null,
      },
      create: {
        date: toDbDate(date),
        maxBoxes,
        isClosed,
        cutOffAt: cutOff,
        notes: notes ?? null,
      },
    });
  } catch {
    return { message: "Tanggal gagal disimpan. Coba lagi." };
  }

  await logAudit({
    userId: Number(session.user.id),
    entity: "ProductionCalendar",
    entityId: date,
    action: existing ? "UPDATE" : "CREATE",
    diff: {
      maxBoxes,
      isClosed,
      cutOffAt: cutOff?.toISOString() ?? null,
      notes: notes ?? null,
      usedBoxes: used,
    },
  });

  updateTag("capacity");
  updateTag("inquiries");
  redirect(`/admin/kalender/${date}?saved=1`);
}

export async function deleteCalendarDate(formData: FormData) {
  requireFeature("events");
  const session = await requireAdminSession();
  const date = String(formData.get("date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;

  const db = getDb();
  const existing = await db.productionCalendar.findUnique({
    where: { date: toDbDate(date) },
  });
  if (!existing) {
    redirect(`/admin/kalender/${date}?saved=kosong`);
  }

  await db.productionCalendar.delete({ where: { date: toDbDate(date) } });
  await logAudit({
    userId: Number(session.user.id),
    entity: "ProductionCalendar",
    entityId: date,
    action: "DELETE",
    diff: { maxBoxes: existing.maxBoxes, isClosed: existing.isClosed },
  });

  updateTag("capacity");
  redirect(`/admin/kalender?month=${date.slice(0, 7)}&saved=dihapus`);
}
