"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { logAudit } from "@/lib/audit";
import { requireAdminSession } from "@/lib/auth-guard";
import { getDb } from "@/lib/db";
import { requireFeature } from "@/lib/features";
import { buildPriceListData, priceListWarnings } from "@/lib/price-list";

const publishSchema = z
  .object({
    version: z
      .string()
      .trim()
      .min(1, "Versi wajib diisi.")
      .max(30)
      .regex(
        /^[A-Za-z0-9._-]+$/,
        "Versi hanya boleh huruf, angka, titik, garis.",
      ),
    validFrom: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal berlaku tidak valid."),
    validUntil: z.preprocess(
      (value) => (value === "" || value === null ? undefined : value),
      z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional(),
    ),
  })
  .refine((data) => !data.validUntil || data.validUntil >= data.validFrom, {
    message: "Tanggal berakhir tidak boleh sebelum tanggal berlaku.",
    path: ["validUntil"],
  });

export async function publishPriceList(formData: FormData) {
  requireFeature("priceList");
  const session = await requireAdminSession();
  const parsed = publishSchema.safeParse({
    version: formData.get("version"),
    validFrom: formData.get("validFrom"),
    validUntil: formData.get("validUntil") ?? "",
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Periksa kembali data daftar harga.";
    redirect(`/admin/harga?error=${encodeURIComponent(message)}`);
  }

  const meta = parsed.data;
  const data = await buildPriceListData({
    version: meta.version,
    validFrom: meta.validFrom,
    validUntil: meta.validUntil ?? null,
  });

  const warnings = priceListWarnings(data);
  if (warnings.length > 0) {
    redirect(`/admin/harga?error=${encodeURIComponent(warnings.join(" "))}`);
  }

  const db = getDb();
  const duplicate = await db.priceList.findFirst({
    where: { version: meta.version },
    select: { id: true },
  });
  if (duplicate) {
    redirect(
      `/admin/harga?error=${encodeURIComponent("Versi tersebut sudah pernah diterbitkan. Gunakan versi lain.")}`,
    );
  }

  try {
    await db.$transaction(
      async (tx) => {
        await tx.priceList.updateMany({
          where: { isActive: true },
          data: { isActive: false },
        });
        const created = await tx.priceList.create({
          data: {
            version: meta.version,
            validFrom: new Date(`${meta.validFrom}T00:00:00.000Z`),
            validUntil: meta.validUntil
              ? new Date(`${meta.validUntil}T00:00:00.000Z`)
              : null,
            fileUrl: "pending",
            data,
            isActive: true,
            createdBy: Number(session.user.id),
          },
        });
        await tx.priceList.update({
          where: { id: created.id },
          data: { fileUrl: `/api/price-list/${created.id}` },
        });
        return created;
      },
      { isolationLevel: "Serializable" },
    );
  } catch (error) {
    console.error("publishPriceList failed", error);
    redirect(
      `/admin/harga?error=${encodeURIComponent("Daftar harga gagal diterbitkan. Coba lagi.")}`,
    );
  }

  await logAudit({
    userId: Number(session.user.id),
    entity: "PriceList",
    entityId: meta.version,
    action: "PUBLISH",
    diff: {
      version: meta.version,
      validFrom: meta.validFrom,
      validUntil: meta.validUntil ?? null,
      products: data.products.length,
      packages: data.packages.length,
    },
  });

  updateTag("price-list");
  redirect("/admin/harga?saved=terbit");
}

export async function activatePriceList(formData: FormData) {
  requireFeature("priceList");
  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) redirect("/admin/harga?error=Versi+tidak+valid.");

  const db = getDb();
  const existing = await db.priceList.findUnique({ where: { id } });
  if (!existing) redirect("/admin/harga?error=Versi+tidak+ditemukan.");

  await db.$transaction(
    async (tx) => {
      await tx.priceList.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
      await tx.priceList.update({ where: { id }, data: { isActive: true } });
    },
    { isolationLevel: "Serializable" },
  );

  await logAudit({
    userId: Number(session.user.id),
    entity: "PriceList",
    entityId: String(id),
    action: "ACTIVATE",
    diff: { version: existing.version },
  });

  updateTag("price-list");
  redirect("/admin/harga?saved=aktif");
}

export async function deactivatePriceList(formData: FormData) {
  requireFeature("priceList");
  const session = await requireAdminSession();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) redirect("/admin/harga?error=Versi+tidak+valid.");

  const existing = await getDb().priceList.findUnique({ where: { id } });
  if (!existing) redirect("/admin/harga?error=Versi+tidak+ditemukan.");

  await getDb().priceList.update({
    where: { id },
    data: { isActive: false },
  });

  await logAudit({
    userId: Number(session.user.id),
    entity: "PriceList",
    entityId: String(id),
    action: "DEACTIVATE",
    diff: { version: existing.version },
  });

  updateTag("price-list");
  redirect("/admin/harga?saved=nonaktif");
}
