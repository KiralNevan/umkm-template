"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { getDb } from "@/lib/db";
import { requireFeature } from "@/lib/features";
import { faqSchema, type FaqActionState } from "@/lib/validations/faq";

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

export async function saveFaq(
  _previousState: FaqActionState,
  formData: FormData,
): Promise<FaqActionState> {
  requireFeature("faq");

  const session = await requireAdminSession();
  const idValue = formData.get("id");
  const id = idValue ? Number(idValue) : null;

  const parsed = faqSchema.safeParse({
    question: formData.get("question") ?? "",
    answer: formData.get("answer") ?? "",
    category: formData.get("category") ?? "",
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return {
      message: "Periksa kembali data FAQ.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const data = parsed.data;
  const db = getDb();
  const faqData = {
    question: data.question,
    answer: data.answer,
    category: data.category ?? null,
    sortOrder: data.sortOrder,
    isActive: data.isActive,
  };

  try {
    if (id) {
      const existing = await db.faq.findUnique({ where: { id } });
      if (!existing) return { message: "FAQ tidak ditemukan." };

      await db.faq.update({ where: { id }, data: faqData });
      await logAudit({
        userId: Number(session.user.id),
        entity: "Faq",
        entityId: String(id),
        action: "UPDATE",
        diff: { question: data.question, isActive: data.isActive },
      });
    } else {
      const created = await db.faq.create({ data: faqData });
      await logAudit({
        userId: Number(session.user.id),
        entity: "Faq",
        entityId: String(created.id),
        action: "CREATE",
        diff: { question: data.question },
      });
    }
  } catch {
    return { message: "FAQ gagal disimpan. Coba lagi." };
  }

  updateTag("faqs");
  updateTag("home");
  redirect(`/admin/faq?saved=${id ? "diperbarui" : "dibuat"}`);
}

export async function deleteFaq(formData: FormData) {
  requireFeature("faq");

  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const existing = await db.faq.findUnique({ where: { id } });
  if (!existing) return;

  await db.faq.delete({ where: { id } });
  await logAudit({
    userId: Number(session.user.id),
    entity: "Faq",
    entityId: String(id),
    action: "DELETE",
    diff: { question: existing.question },
  });

  updateTag("faqs");
  updateTag("home");
  redirect("/admin/faq?saved=dihapus");
}

export async function toggleFaqActive(formData: FormData) {
  requireFeature("faq");

  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  const next = formData.get("next") === "true";
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const updated = await db.faq.update({
    where: { id },
    data: { isActive: next },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "Faq",
    entityId: String(id),
    action: "TOGGLE_ACTIVE",
    diff: { question: updated.question, isActive: next },
  });

  updateTag("faqs");
  updateTag("home");
  redirect("/admin/faq");
}
