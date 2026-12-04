"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { getDb } from "@/lib/db";
import { requireFeature } from "@/lib/features";
import {
  packageSchema,
  type PackageActionState,
} from "@/lib/validations/package";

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

function isUniqueError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

export async function savePackage(
  _previousState: PackageActionState,
  formData: FormData,
): Promise<PackageActionState> {
  requireFeature("events");
  const session = await requireAdminSession();
  const idValue = formData.get("id");
  const id = idValue ? Number(idValue) : null;

  const raw = {
    name: String(formData.get("name") ?? ""),
    type: String(formData.get("type") ?? "SNACK_BOX"),
    tier: String(formData.get("tier") ?? ""),
    basePrice: formData.get("basePrice"),
    includesPackaging: formData.get("includesPackaging") === "on",
    packagingPrice: formData.get("packagingPrice") ?? "",
    includesDrink: formData.get("includesDrink") === "on",
    drinkPrice: formData.get("drinkPrice") ?? "",
    minOrder: formData.get("minOrder") ?? 1,
    maxOrderQuantity: formData.get("maxOrderQuantity") ?? "",
    leadTimeDays: formData.get("leadTimeDays") ?? 0,
    compositionNote: formData.get("compositionNote") ?? "",
    isActive: formData.get("isActive") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
  };

  const parsed = packageSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      message: "Periksa kembali data paket.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const data = parsed.data;
  const db = getDb();

  const packageData = {
    name: data.name,
    type: data.type,
    tier: data.tier,
    basePrice: data.basePrice,
    includesPackaging: data.includesPackaging,
    packagingPrice: data.includesPackaging
      ? null
      : (data.packagingPrice ?? null),
    includesDrink: data.includesDrink,
    drinkPrice: data.includesDrink ? null : (data.drinkPrice ?? null),
    minOrder: data.minOrder,
    maxOrderQuantity: data.maxOrderQuantity ?? null,
    leadTimeDays: data.leadTimeDays,
    compositionNote: data.compositionNote ?? null,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
  };

  try {
    if (id) {
      const existing = await db.packageTemplate.findUnique({ where: { id } });
      if (!existing) return { message: "Paket tidak ditemukan." };

      await db.packageTemplate.update({ where: { id }, data: packageData });
      await logAudit({
        userId: Number(session.user.id),
        entity: "PackageTemplate",
        entityId: String(id),
        action: "UPDATE",
        diff: {
          name: data.name,
          type: data.type,
          tier: data.tier,
          basePrice: data.basePrice,
          isActive: data.isActive,
        },
      });
    } else {
      const created = await db.packageTemplate.create({
        data: packageData,
      });
      await logAudit({
        userId: Number(session.user.id),
        entity: "PackageTemplate",
        entityId: String(created.id),
        action: "CREATE",
        diff: {
          name: data.name,
          type: data.type,
          tier: data.tier,
          basePrice: data.basePrice,
        },
      });
    }
  } catch (error) {
    if (isUniqueError(error)) {
      return {
        message: "Kombinasi jenis dan tier sudah ada. Gunakan tier lain.",
        fieldErrors: { tier: "Tier ini sudah dipakai untuk jenis yang sama." },
      };
    }
    return { message: "Paket gagal disimpan. Coba lagi." };
  }

  updateTag("packages");
  updateTag("home");
  redirect(`/admin/paket?saved=${id ? "diperbarui" : "dibuat"}`);
}

export async function deletePackage(formData: FormData) {
  requireFeature("events");
  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const existing = await db.packageTemplate.findUnique({ where: { id } });
  if (!existing) return;

  await db.packageTemplate.delete({ where: { id } });
  await logAudit({
    userId: Number(session.user.id),
    entity: "PackageTemplate",
    entityId: String(id),
    action: "DELETE",
    diff: { name: existing.name, type: existing.type, tier: existing.tier },
  });

  updateTag("packages");
  updateTag("home");
  redirect("/admin/paket?saved=dihapus");
}

export async function togglePackageActive(formData: FormData) {
  requireFeature("events");
  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  const next = formData.get("next") === "true";
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const updated = await db.packageTemplate.update({
    where: { id },
    data: { isActive: next },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "PackageTemplate",
    entityId: String(id),
    action: "TOGGLE_ACTIVE",
    diff: { name: updated.name, isActive: next },
  });

  updateTag("packages");
  updateTag("home");
  redirect("/admin/paket");
}
