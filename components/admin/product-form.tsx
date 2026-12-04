"use client";

import Link from "next/link";
import { useActionState } from "react";

import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ProductActionState } from "@/lib/validations/product";

import { saveProduct } from "@/app/(admin)/admin/(dashboard)/produk/actions";

type CategoryOption = {
  id: number;
  name: string;
};

export type ProductFormValues = {
  id: number;
  name: string;
  categoryId: number;
  description: string | null;
  priceMin: number;
  priceMax: number | null;
  priceNote: string | null;
  unit: string;
  minOrder: number;
  leadTimeDays: number;
  taxStatus: string;
  orderType: string;
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  imageUrl: string | null;
  imageAlt: string | null;
};

const initialState: ProductActionState = {};

function FieldError({
  state,
  name,
}: {
  state: ProductActionState;
  name: string;
}) {
  const message = state.fieldErrors?.[name];
  if (!message) return null;
  return (
    <p className="text-danger text-xs font-medium" role="alert">
      {message}
    </p>
  );
}

export function ProductForm({
  categories,
  product,
}: {
  categories: CategoryOption[];
  product?: ProductFormValues;
}) {
  const [state, formAction, pending] = useActionState(
    saveProduct,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      {state.message ? (
        <div
          role="alert"
          className="bg-danger/10 text-danger rounded-md px-4 py-3 text-sm font-medium"
        >
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Nama produk</Label>
            <Input
              id="name"
              name="name"
              defaultValue={product?.name ?? ""}
              placeholder="Contoh: Produk Unggulan"
              required
              maxLength={120}
            />
            <FieldError state={state} name="name" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="categoryId">Kategori</Label>
              <select
                id="categoryId"
                name="categoryId"
                defaultValue={product?.categoryId ?? ""}
                required
                className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus h-11 w-full rounded-md border px-3 text-base shadow-sm outline-none focus-visible:ring-2"
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <FieldError state={state} name="categoryId" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Satuan</Label>
              <Input
                id="unit"
                name="unit"
                defaultValue={product?.unit ?? "pcs"}
                placeholder="pcs / dus / box"
                maxLength={20}
                required
              />
              <FieldError state={state} name="unit" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi singkat</Label>
            <textarea
              id="description"
              name="description"
              defaultValue={product?.description ?? ""}
              rows={4}
              maxLength={600}
              placeholder="Bahan, rasa, atau keunggulan produk."
              className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus w-full rounded-md border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
            />
            <FieldError state={state} name="description" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="priceMin">Harga minimal (Rp)</Label>
              <Input
                id="priceMin"
                name="priceMin"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={product?.priceMin ?? ""}
                placeholder="5000"
                required
              />
              <FieldError state={state} name="priceMin" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priceMax">Harga maksimal (opsional)</Label>
              <Input
                id="priceMax"
                name="priceMax"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={product?.priceMax ?? ""}
                placeholder="Kosongkan jika harga tunggal"
              />
              <FieldError state={state} name="priceMax" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priceNote">Catatan harga (opsional)</Label>
            <Input
              id="priceNote"
              name="priceNote"
              defaultValue={product?.priceNote ?? ""}
              placeholder="Contoh: harga per dus"
              maxLength={120}
            />
            <FieldError state={state} name="priceNote" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="minOrder">Minimal order</Label>
              <Input
                id="minOrder"
                name="minOrder"
                type="number"
                inputMode="numeric"
                min={1}
                defaultValue={product?.minOrder ?? 1}
                required
              />
              <FieldError state={state} name="minOrder" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="leadTimeDays">H- pemesanan</Label>
              <Input
                id="leadTimeDays"
                name="leadTimeDays"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={product?.leadTimeDays ?? 0}
                required
              />
              <FieldError state={state} name="leadTimeDays" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sortOrder">Urutan tampil</Label>
              <Input
                id="sortOrder"
                name="sortOrder"
                type="number"
                inputMode="numeric"
                defaultValue={product?.sortOrder ?? 0}
              />
              <FieldError state={state} name="sortOrder" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="taxStatus">Status pajak</Label>
              <select
                id="taxStatus"
                name="taxStatus"
                defaultValue={product?.taxStatus ?? "BEBAS_PPN"}
                className="border-border bg-surface text-foreground h-11 w-full rounded-md border px-3 text-base shadow-sm outline-none"
              >
                <option value="BEBAS_PPN">Bebas PPN</option>
                <option value="PPN">PPN</option>
                <option value="PPH">PPh</option>
                <option value="PAJAK_DAERAH">Pajak Daerah</option>
              </select>
              <FieldError state={state} name="taxStatus" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="orderType">Tipe pesanan</Label>
              <select
                id="orderType"
                name="orderType"
                defaultValue={product?.orderType ?? "READY"}
                className="border-border bg-surface text-foreground h-11 w-full rounded-md border px-3 text-base shadow-sm outline-none"
              >
                <option value="READY">Tersedia</option>
                <option value="PO">Pre-order</option>
              </select>
              <FieldError state={state} name="orderType" />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <ImageUploadField
            initialUrl={product?.imageUrl}
            initialAlt={product?.imageAlt}
          />

          <div className="border-border bg-surface-muted/60 space-y-3 rounded-md border p-4">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="isAvailable"
                defaultChecked={product?.isAvailable ?? true}
                className="border-border mt-0.5 size-4 rounded"
              />
              <span>
                <span className="text-cocoa font-medium">
                  Tampilkan sebagai tersedia
                </span>
                <span className="text-muted-foreground block text-xs">
                  Jika dimatikan, produk tampil sebagai habis.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="isFeatured"
                defaultChecked={product?.isFeatured ?? false}
                className="border-border mt-0.5 size-4 rounded"
              />
              <span>
                <span className="text-cocoa font-medium">Produk unggulan</span>
                <span className="text-muted-foreground block text-xs">
                  Tampil di beranda dan urutan atas katalog.
                </span>
              </span>
            </label>
          </div>

          <div className="border-border flex flex-col gap-2 border-t pt-4 sm:flex-row">
            <Button type="submit" disabled={pending} className="sm:flex-1">
              {pending
                ? "Menyimpan…"
                : product
                  ? "Simpan perubahan"
                  : "Tambah produk"}
            </Button>
            <Link
              href="/admin/produk"
              className="border-clay/40 text-cocoa hover:bg-sand inline-flex min-h-11 items-center justify-center rounded-md border px-5 text-sm font-semibold"
            >
              Batal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}
