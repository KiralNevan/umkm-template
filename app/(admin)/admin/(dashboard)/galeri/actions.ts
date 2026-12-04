"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { getDb } from "@/lib/db";
import { features, requireFeature } from "@/lib/features";
import { resolveGallerySeasonalValue } from "@/lib/gallery-seasonal";
import {
  gallerySchema,
  type GalleryActionState,
} from "@/lib/validations/gallery";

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

export async function saveGallery(
  _previousState: GalleryActionState,
  formData: FormData,
): Promise<GalleryActionState> {
  requireFeature("gallery");

  const session = await requireAdminSession();
  const idValue = formData.get("id");
  const id = idValue ? Number(idValue) : null;

  const raw = {
    title: String(formData.get("title") ?? ""),
    category: String(formData.get("category") ?? "TAMPAHAN"),
    caption: formData.get("caption") ?? "",
    priceMin: formData.get("priceMin") ?? "",
    priceMax: formData.get("priceMax") ?? "",
    isSeasonal: formData.get("isSeasonal") === "on",
    isActive: formData.get("isActive") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
  };

  const parsed = gallerySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      message: "Periksa kembali data galeri.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const data = parsed.data;
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();
  const imageAlt = String(formData.get("imageAlt") ?? "").trim() || data.title;

  if (
    imageUrl &&
    !imageUrl.startsWith("/") &&
    !imageUrl.startsWith("https://")
  ) {
    return { message: "URL gambar tidak valid." };
  }

  if (!id && !imageUrl) {
    return {
      message: "Foto wajib diunggah untuk item galeri baru.",
      fieldErrors: { imageUrl: "Unggah foto terlebih dahulu." },
    };
  }

  const db = getDb();
  const galleryData = {
    title: data.title,
    category: data.category,
    caption: data.caption ?? null,
    priceMin: data.priceMin ?? null,
    priceMax: data.priceMax ?? null,
    imageUrl: imageUrl || undefined,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
  };

  try {
    if (id) {
      const existing = await db.gallery.findUnique({ where: { id } });
      if (!existing) return { message: "Item galeri tidak ditemukan." };

      const isSeasonal = resolveGallerySeasonalValue({
        seasonalEnabled: features.seasonal,
        submitted: data.isSeasonal,
        existing: existing.isSeasonal,
      });

      await db.gallery.update({
        where: { id },
        data: {
          ...galleryData,
          ...(isSeasonal === undefined ? {} : { isSeasonal }),
          imageUrl: imageUrl || existing.imageUrl,
          imageAlt,
        },
      });
      await logAudit({
        userId: Number(session.user.id),
        entity: "Gallery",
        entityId: String(id),
        action: "UPDATE",
        diff: {
          title: data.title,
          category: data.category,
          isActive: data.isActive,
        },
      });
    } else {
      const isSeasonal = resolveGallerySeasonalValue({
        seasonalEnabled: features.seasonal,
        submitted: data.isSeasonal,
      });

      const created = await db.gallery.create({
        data: {
          ...galleryData,
          isSeasonal: isSeasonal ?? false,
          imageUrl: imageUrl,
          imageAlt,
        },
      });
      await logAudit({
        userId: Number(session.user.id),
        entity: "Gallery",
        entityId: String(created.id),
        action: "CREATE",
        diff: { title: data.title, category: data.category },
      });
    }
  } catch {
    return { message: "Galeri gagal disimpan. Coba lagi." };
  }

  updateTag("galleries");
  updateTag("home");
  redirect(`/admin/galeri?saved=${id ? "diperbarui" : "dibuat"}`);
}

export async function deleteGallery(formData: FormData) {
  requireFeature("gallery");

  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const existing = await db.gallery.findUnique({ where: { id } });
  if (!existing) return;

  await db.gallery.delete({ where: { id } });
  await logAudit({
    userId: Number(session.user.id),
    entity: "Gallery",
    entityId: String(id),
    action: "DELETE",
    diff: { title: existing.title, category: existing.category },
  });

  updateTag("galleries");
  updateTag("home");
  redirect("/admin/galeri?saved=dihapus");
}

export async function toggleGalleryActive(formData: FormData) {
  requireFeature("gallery");

  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  const next = formData.get("next") === "true";
  if (!Number.isFinite(id)) return;

  const db = getDb();
  const updated = await db.gallery.update({
    where: { id },
    data: { isActive: next },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "Gallery",
    entityId: String(id),
    action: "TOGGLE_ACTIVE",
    diff: { title: updated.title, isActive: next },
  });

  updateTag("galleries");
  updateTag("home");
  redirect("/admin/galeri");
}
