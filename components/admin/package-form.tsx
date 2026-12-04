"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PackageActionState } from "@/lib/validations/package";

import { savePackage } from "@/app/(admin)/admin/(dashboard)/paket/actions";

export type PackageTypeLabels = Record<
  "SNACK_BOX" | "NASI_BOX" | "TAMPAHAN",
  string
>;

const packageTypes = ["SNACK_BOX", "NASI_BOX", "TAMPAHAN"] as const;

export type PackageFormValues = {
  id: number;
  name: string;
  type: string;
  tier: string;
  basePrice: number;
  includesPackaging: boolean;
  packagingPrice: number | null;
  includesDrink: boolean;
  drinkPrice: number | null;
  minOrder: number;
  maxOrderQuantity: number | null;
  leadTimeDays: number;
  compositionNote: string | null;
  isActive: boolean;
  sortOrder: number;
};

const initialState: PackageActionState = {};

function FieldError({
  state,
  name,
}: {
  state: PackageActionState;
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

export function PackageForm({
  package: pkg,
  typeLabels,
}: {
  package?: PackageFormValues;
  typeLabels: PackageTypeLabels;
}) {
  const [state, formAction, pending] = useActionState(
    savePackage,
    initialState,
  );
  const [includesPackaging, setIncludesPackaging] = useState(
    pkg?.includesPackaging ?? true,
  );
  const [includesDrink, setIncludesDrink] = useState(
    pkg?.includesDrink ?? true,
  );

  return (
    <form action={formAction} className="space-y-6">
      {pkg ? <input type="hidden" name="id" value={pkg.id} /> : null}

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
            <Label htmlFor="name">Nama paket</Label>
            <Input
              id="name"
              name="name"
              defaultValue={pkg?.name ?? ""}
              placeholder="Contoh: Paket Standar"
              required
              maxLength={100}
            />
            <FieldError state={state} name="name" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Jenis paket</Label>
              <select
                id="type"
                name="type"
                defaultValue={pkg?.type ?? "SNACK_BOX"}
                className="border-border bg-surface text-foreground h-11 w-full rounded-md border px-3 text-base shadow-sm outline-none"
              >
                {packageTypes.map((type) => (
                  <option key={type} value={type}>
                    {typeLabels[type]}
                  </option>
                ))}
              </select>
              <FieldError state={state} name="type" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tier">Nama tier</Label>
              <Input
                id="tier"
                name="tier"
                defaultValue={pkg?.tier ?? ""}
                placeholder="Ekonomis / Standar / Lengkap"
                required
                maxLength={50}
              />
              <FieldError state={state} name="tier" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="basePrice">Harga dasar per dus (Rp)</Label>
            <Input
              id="basePrice"
              name="basePrice"
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={pkg?.basePrice ?? ""}
              placeholder="10000"
              required
            />
            <FieldError state={state} name="basePrice" />
          </div>

          <div className="border-border space-y-4 rounded-md border p-4">
            <div className="space-y-2">
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="includesPackaging"
                  checked={includesPackaging}
                  onChange={(event) =>
                    setIncludesPackaging(event.target.checked)
                  }
                  className="border-border mt-0.5 size-4 rounded"
                />
                <span>
                  <span className="text-cocoa font-medium">
                    Harga sudah termasuk dus kemasan
                  </span>
                  <span className="text-muted-foreground block text-xs">
                    Jika tidak dicentang, isi harga kemasan per dus.
                  </span>
                </span>
              </label>
              {!includesPackaging ? (
                <div className="space-y-2 pt-1">
                  <Label htmlFor="packagingPrice">
                    Harga kemasan per dus (Rp)
                  </Label>
                  <Input
                    id="packagingPrice"
                    name="packagingPrice"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    defaultValue={pkg?.packagingPrice ?? ""}
                    placeholder="1300"
                  />
                  <FieldError state={state} name="packagingPrice" />
                </div>
              ) : null}
            </div>

            <div className="space-y-2 border-t pt-4">
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="includesDrink"
                  checked={includesDrink}
                  onChange={(event) => setIncludesDrink(event.target.checked)}
                  className="border-border mt-0.5 size-4 rounded"
                />
                <span>
                  <span className="text-cocoa font-medium">
                    Harga sudah termasuk air minum
                  </span>
                  <span className="text-muted-foreground block text-xs">
                    Jika tidak dicentang, isi harga air per dus.
                  </span>
                </span>
              </label>
              {!includesDrink ? (
                <div className="space-y-2 pt-1">
                  <Label htmlFor="drinkPrice">
                    Harga air minum per dus (Rp)
                  </Label>
                  <Input
                    id="drinkPrice"
                    name="drinkPrice"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    defaultValue={pkg?.drinkPrice ?? ""}
                    placeholder="950"
                  />
                  <FieldError state={state} name="drinkPrice" />
                </div>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="compositionNote">Catatan isian</Label>
            <textarea
              id="compositionNote"
              name="compositionNote"
              defaultValue={pkg?.compositionNote ?? ""}
              rows={3}
              maxLength={500}
              placeholder="Contoh: isian menyesuaikan ketersediaan hari itu."
              className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus w-full rounded-md border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
            />
            <FieldError state={state} name="compositionNote" />
          </div>
        </div>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="minOrder">Minimum order (dus)</Label>
              <Input
                id="minOrder"
                name="minOrder"
                type="number"
                inputMode="numeric"
                min={1}
                defaultValue={pkg?.minOrder ?? 20}
                required
              />
              <FieldError state={state} name="minOrder" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxOrderQuantity">Maksimum (opsional)</Label>
              <Input
                id="maxOrderQuantity"
                name="maxOrderQuantity"
                type="number"
                inputMode="numeric"
                min={1}
                defaultValue={pkg?.maxOrderQuantity ?? ""}
                placeholder="Kosongkan jika tidak ada"
              />
              <FieldError state={state} name="maxOrderQuantity" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="leadTimeDays">H- pemesanan</Label>
              <Input
                id="leadTimeDays"
                name="leadTimeDays"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={pkg?.leadTimeDays ?? 2}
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
                defaultValue={pkg?.sortOrder ?? 0}
              />
              <FieldError state={state} name="sortOrder" />
            </div>
          </div>

          <div className="border-border bg-surface-muted/60 rounded-md border p-4">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={pkg?.isActive ?? true}
                className="border-border mt-0.5 size-4 rounded"
              />
              <span>
                <span className="text-cocoa font-medium">Paket aktif</span>
                <span className="text-muted-foreground block text-xs">
                  Hanya paket aktif yang bisa dipilih di simulator.
                </span>
              </span>
            </label>
          </div>

          <div className="border-border flex flex-col gap-2 border-t pt-4 sm:flex-row">
            <Button type="submit" disabled={pending} className="sm:flex-1">
              {pending
                ? "Menyimpan…"
                : pkg
                  ? "Simpan perubahan"
                  : "Tambah paket"}
            </Button>
            <Link
              href="/admin/paket"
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
