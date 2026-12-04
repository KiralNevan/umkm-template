"use client";

import Link from "next/link";
import { useActionState } from "react";

import { ImageUploadField } from "@/components/admin/image-upload-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { GalleryActionState } from "@/lib/validations/gallery";

import { saveGallery } from "@/app/(admin)/admin/(dashboard)/galeri/actions";

export type GalleryCategoryLabels = Record<
  "TAMPAHAN" | "HANTARAN" | "PARCEL",
  string
>;

const galleryCategories = ["TAMPAHAN", "HANTARAN", "PARCEL"] as const;

export type GalleryFormValues = {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  caption: string | null;
  priceMin: number | null;
  priceMax: number | null;
  isSeasonal: boolean;
  isActive: boolean;
  sortOrder: number;
};

const initialState: GalleryActionState = {};

function FieldError({
  state,
  name,
}: {
  state: GalleryActionState;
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

export function GalleryForm({
  item,
  categoryLabels,
  seasonalEnabled,
}: {
  item?: GalleryFormValues;
  categoryLabels: GalleryCategoryLabels;
  seasonalEnabled: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    saveGallery,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}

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
            <Label htmlFor="title">Judul</Label>
            <Input
              id="title"
              name="title"
              defaultValue={item?.title ?? ""}
              placeholder="Contoh: Nama item galeri"
              required
              maxLength={120}
            />
            <FieldError state={state} name="title" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <select
                id="category"
                name="category"
                defaultValue={item?.category ?? "TAMPAHAN"}
                className="border-border bg-surface text-foreground h-11 w-full rounded-md border px-3 text-base shadow-sm outline-none"
              >
                {galleryCategories.map((category) => (
                  <option key={category} value={category}>
                    {categoryLabels[category]}
                  </option>
                ))}
              </select>
              <FieldError state={state} name="category" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sortOrder">Urutan tampil</Label>
              <Input
                id="sortOrder"
                name="sortOrder"
                type="number"
                inputMode="numeric"
                defaultValue={item?.sortOrder ?? 0}
              />
              <FieldError state={state} name="sortOrder" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caption">Keterangan isi</Label>
            <textarea
              id="caption"
              name="caption"
              defaultValue={item?.caption ?? ""}
              rows={3}
              maxLength={300}
              placeholder="Contoh: isi paket dan detail produk."
              className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus w-full rounded-md border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
            />
            <FieldError state={state} name="caption" />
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
                defaultValue={item?.priceMin ?? ""}
                placeholder="125000"
              />
              <FieldError state={state} name="priceMin" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priceMax">Harga maksimal (Rp)</Label>
              <Input
                id="priceMax"
                name="priceMax"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={item?.priceMax ?? ""}
                placeholder="Kosongkan jika harga tunggal"
              />
              <FieldError state={state} name="priceMax" />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <ImageUploadField
            initialUrl={item?.imageUrl}
            initialAlt={item?.title}
            label="Foto galeri"
          />
          <FieldError state={state} name="imageUrl" />

          <div className="border-border bg-surface-muted/60 space-y-3 rounded-md border p-4">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={item?.isActive ?? true}
                className="border-border mt-0.5 size-4 rounded"
              />
              <span>
                <span className="text-cocoa font-medium">
                  Tampilkan di galeri
                </span>
                <span className="text-muted-foreground block text-xs">
                  Item nonaktif tidak tampil di website.
                </span>
              </span>
            </label>

            {seasonalEnabled ? (
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isSeasonal"
                  defaultChecked={item?.isSeasonal ?? false}
                  className="border-border mt-0.5 size-4 rounded"
                />
                <span>
                  <span className="text-cocoa font-medium">Item musiman</span>
                  <span className="text-muted-foreground block text-xs">
                    Tampil dengan label musiman saat mode aktif.
                  </span>
                </span>
              </label>
            ) : null}
          </div>

          <div className="border-border flex flex-col gap-2 border-t pt-4 sm:flex-row">
            <Button type="submit" disabled={pending} className="sm:flex-1">
              {pending
                ? "Menyimpan…"
                : item
                  ? "Simpan perubahan"
                  : "Tambah item"}
            </Button>
            <Link
              href="/admin/galeri"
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
