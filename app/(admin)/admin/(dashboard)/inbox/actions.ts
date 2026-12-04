"use server";

import { updateTag } from "next/cache";
import { notFound, redirect } from "next/navigation";

import type { InquiryStatus } from "@/generated/prisma/client";
import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { getDb } from "@/lib/db";
import { inboxEnabled } from "@/lib/features";
import {
  canTransitionInquiry,
  INQUIRY_STATUS_LABELS,
} from "@/lib/inquiry-status";

const validStatuses: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "CONFIRMED",
  "DONE",
  "CANCELLED",
];

function appendNote(
  existing: string | null,
  status: InquiryStatus,
  note: string,
): string | null {
  if (!note.trim()) return existing;
  const stamp = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  const line = `[${stamp} · ${INQUIRY_STATUS_LABELS[status]}] ${note.trim()}`;
  return existing ? `${existing}\n${line}` : line;
}

export async function updateInquiryStatus(formData: FormData) {
  const session = await requireAdminSession();
  if (!inboxEnabled()) notFound();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "") as InquiryStatus;
  const note = String(formData.get("note") ?? "");

  if (!Number.isInteger(id) || !validStatuses.includes(status)) {
    redirect("/admin/inbox?error=Data+status+tidak+valid.");
  }

  const db = getDb();
  const existing = await db.inquiry.findUnique({ where: { id } });
  if (!existing) {
    redirect("/admin/inbox?error=Inquiry+tidak+ditemukan.");
  }

  if (!canTransitionInquiry(existing.status, status)) {
    redirect(`/admin/inbox/${id}?error=Perubahan+status+tidak+diizinkan.`);
  }

  await db.inquiry.update({
    where: { id },
    data: {
      status,
      adminNotes: appendNote(existing.adminNotes, status, note),
    },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "Inquiry",
    entityId: String(id),
    action: "UPDATE_STATUS",
    diff: {
      code: existing.code,
      from: existing.status,
      to: status,
      note: note.trim() || null,
    },
  });

  updateTag("inquiries");
  updateTag("capacity");
  redirect(`/admin/inbox/${id}?saved=status`);
}

export async function updateInquiryNotes(formData: FormData) {
  const session = await requireAdminSession();
  if (!inboxEnabled()) notFound();
  const id = Number(formData.get("id"));
  const notes = String(formData.get("adminNotes") ?? "").slice(0, 5000);

  if (!Number.isInteger(id)) {
    redirect("/admin/inbox?error=Inquiry+tidak+valid.");
  }

  const db = getDb();
  const existing = await db.inquiry.findUnique({ where: { id } });
  if (!existing) {
    redirect("/admin/inbox?error=Inquiry+tidak+ditemukan.");
  }

  await db.inquiry.update({
    where: { id },
    data: { adminNotes: notes.trim() || null },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "Inquiry",
    entityId: String(id),
    action: "UPDATE_NOTES",
    diff: { code: existing.code },
  });

  updateTag("inquiries");
  redirect(`/admin/inbox/${id}?saved=catatan`);
}
