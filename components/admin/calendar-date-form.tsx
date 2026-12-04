"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CalendarActionState } from "@/lib/validations/calendar";

import { saveCalendarDate } from "@/app/(admin)/admin/(dashboard)/kalender/actions";

const initialState: CalendarActionState = {};

export function CalendarDateForm({
  date,
  maxBoxes,
  isClosed,
  cutOffAt,
  notes,
  usedBoxes,
  defaultValue,
}: {
  date: string;
  maxBoxes: number | null;
  isClosed: boolean;
  cutOffAt: string;
  notes: string;
  usedBoxes: number;
  defaultValue: number | null;
}) {
  const [state, formAction, pending] = useActionState(
    saveCalendarDate,
    initialState,
  );
  const effectiveMax = maxBoxes ?? defaultValue;
  const overbooked = effectiveMax !== null && usedBoxes > effectiveMax;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="date" value={date} />

      {state.message ? (
        <div
          role="alert"
          className="bg-danger/10 text-danger rounded-md px-4 py-3 text-sm"
        >
          {state.message}
          {state.fieldErrors ? (
            <ul className="mt-1 list-disc pl-5 text-xs">
              {Object.entries(state.fieldErrors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {overbooked ? (
        <div className="bg-accent/20 text-gold-deep rounded-md px-4 py-3 text-sm">
          Perhatian: {usedBoxes} dus sudah tercatat, melebihi kuota{" "}
          {effectiveMax}. Pesanan lama tidak dihapus; tinjau inquiry pada
          tanggal ini.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="maxBoxes">Kuota dus</Label>
          <Input
            id="maxBoxes"
            name="maxBoxes"
            type="number"
            inputMode="numeric"
            min={0}
            required
            defaultValue={maxBoxes ?? defaultValue ?? 100}
            className="mt-2"
          />
          <p className="text-muted-foreground mt-1 text-xs">
            Isi 0 untuk menutup tanggal. Kuota default:{" "}
            {defaultValue ?? "belum diatur"}.
          </p>
        </div>
        <div>
          <Label htmlFor="cutOffAt">Batas pemesanan (cut-off)</Label>
          <Input
            id="cutOffAt"
            name="cutOffAt"
            type="datetime-local"
            defaultValue={cutOffAt}
            className="mt-2"
          />
          <p className="text-muted-foreground mt-1 text-xs">
            Waktu Asia/Jakarta. Kosongkan bila tidak ada cut-off khusus.
          </p>
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-md border p-3 text-sm">
        <input
          type="checkbox"
          name="isClosed"
          defaultChecked={isClosed}
          className="mt-0.5"
        />
        <span>
          <span className="text-cocoa font-medium">Tutup tanggal ini</span>
          <span className="text-muted-foreground block text-xs">
            Simulator akan menolak tanggal ini meskipun masih ada kuota.
          </span>
        </span>
      </label>

      <div>
        <Label htmlFor="notes">Catatan internal</Label>
        <textarea
          id="notes"
          name="notes"
          defaultValue={notes}
          maxLength={300}
          rows={3}
          className="border-border bg-surface text-foreground placeholder:text-muted-foreground focus-visible:border-focus focus-visible:ring-focus mt-2 w-full rounded-md border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
          placeholder="Contoh: libur operasional, produksi terbatas, event besar"
        />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan tanggal"}
      </Button>
    </form>
  );
}
