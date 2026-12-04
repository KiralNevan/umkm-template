"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FaqActionState } from "@/lib/validations/faq";

import { saveFaq } from "@/app/(admin)/admin/(dashboard)/faq/actions";

export type FaqFormValues = {
  id: number;
  question: string;
  answer: string;
  category: string | null;
  sortOrder: number;
  isActive: boolean;
};

const initialState: FaqActionState = {};

function FieldError({ state, name }: { state: FaqActionState; name: string }) {
  const message = state.fieldErrors?.[name];
  if (!message) return null;
  return (
    <p className="text-danger text-xs font-medium" role="alert">
      {message}
    </p>
  );
}

export function FaqForm({ item }: { item?: FaqFormValues }) {
  const [state, formAction, pending] = useActionState(saveFaq, initialState);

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
            <Label htmlFor="question">Pertanyaan</Label>
            <Input
              id="question"
              name="question"
              defaultValue={item?.question ?? ""}
              placeholder="Contoh: Berapa minimal pesanan snack box?"
              required
              maxLength={200}
            />
            <FieldError state={state} name="question" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="answer">Jawaban</Label>
            <textarea
              id="answer"
              name="answer"
              defaultValue={item?.answer ?? ""}
              rows={6}
              maxLength={2000}
              required
              placeholder="Tulis jawaban singkat dan jelas."
              className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus w-full rounded-md border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
            />
            <FieldError state={state} name="answer" />
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="category">Kategori (opsional)</Label>
            <Input
              id="category"
              name="category"
              defaultValue={item?.category ?? ""}
              placeholder="Pemesanan / Pengiriman / Pembayaran"
              maxLength={50}
            />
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

          <div className="border-border bg-surface-muted/60 rounded-md border p-4">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={item?.isActive ?? true}
                className="border-border mt-0.5 size-4 rounded"
              />
              <span>
                <span className="text-cocoa font-medium">Tampilkan di FAQ</span>
                <span className="text-muted-foreground block text-xs">
                  Item nonaktif tidak tampil di website.
                </span>
              </span>
            </label>
          </div>

          <div className="border-border flex flex-col gap-2 border-t pt-4 sm:flex-row">
            <Button type="submit" disabled={pending} className="sm:flex-1">
              {pending
                ? "Menyimpan…"
                : item
                  ? "Simpan perubahan"
                  : "Tambah FAQ"}
            </Button>
            <Link
              href="/admin/faq"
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
