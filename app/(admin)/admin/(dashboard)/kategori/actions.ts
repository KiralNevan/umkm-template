"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { getDb } from "@/lib/db";
import { requireFeature } from "@/lib/features";

function revalidateCategories() {
  updateTag("categories");
  updateTag("products");
  updateTag("home");
}

export async function toggleCategorySeasonal(formData: FormData) {
  requireFeature("seasonal");
  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  const next = formData.get("next") === "true";
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const updated = await db.category.update({
    where: { id },
    data: { isSeasonal: next },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "Category",
    entityId: String(id),
    action: "TOGGLE_SEASONAL",
    diff: { name: updated.name, isSeasonal: next },
  });

  revalidateCategories();
  redirect("/admin/kategori");
}

export async function toggleCategoryActive(formData: FormData) {
  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  const next = formData.get("next") === "true";
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const updated = await db.category.update({
    where: { id },
    data: { isActive: next },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "Category",
    entityId: String(id),
    action: "TOGGLE_ACTIVE",
    diff: { name: updated.name, isActive: next },
  });

  revalidateCategories();
  redirect("/admin/kategori");
}
