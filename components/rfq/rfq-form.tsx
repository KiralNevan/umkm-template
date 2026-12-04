"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useActionState } from "react";

import { createRfq } from "@/app/(public)/instansi/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { RfqActionState } from "@/lib/validations/rfq";

const initialState: RfqActionState = {};

const needOptions = [
  { value: "SNACK_BOX", label: "Snack box" },
  { value: "NASI_BOX", label: "Nasi box" },
  { value: "TAMPAHAN", label: "Tampahan / hantaran" },
  { value: "LAINNYA", label: "Lainnya" },
] as const;

export function RfqForm({
  today,
  clientToken,
}: {
  today: string;
  clientToken: string;
}) {
  const [state, formAction, pending] = useActionState(createRfq, initialState);

  if (state.ok) {
    return (
      <div className="border-border bg-surface border p-6 md:p-8">
        <div className="bg-success/10 text-success inline-flex size-12 items-center justify-center">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </div>
        <h2 className="text-cocoa font-display mt-4 text-3xl">
          Permintaan penawaran diterima.
        </h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {state.message}
        </p>
        <div className="bg-sand/60 mt-5 px-4 py-3">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Nomor referensi
          </p>
          <p className="text-cocoa mt-1 font-mono text-lg font-semibold">
            {state.code}
          </p>
        </div>
        <p className="text-muted-foreground mt-4 text-sm">
          Simpan nomor ini untuk menanyakan status penawaran. Untuk kebutuhan
          mendesak, hubungi admin melalui WhatsApp dan sebutkan nomor referensi.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {state.waUrl ? (
            <a
              href={state.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "wa" })}
            >
              Tindak lanjuti via WhatsApp
            </a>
          ) : null}
          <a
            href="/instansi"
            className={buttonVariants({ variant: "secondary" })}
          >
            Kembali ke halaman instansi
          </a>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="clientToken" value={clientToken} />
      <input
        type="checkbox"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {state.message && !state.ok ? (
        <div
          role="alert"
          className="bg-danger/10 text-danger flex gap-2 px-4 py-3 text-sm"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            {state.message}
            {state.fieldErrors ? (
              <ul className="mt-1 list-disc pl-5 text-xs">
                {Object.entries(state.fieldErrors).map(([field, message]) => (
                  <li key={field}>{message}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="organization">Nama instansi / perusahaan</Label>
          <Input
            id="organization"
            name="organization"
            autoComplete="organization"
            maxLength={120}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="picName">Nama PIC</Label>
          <Input
            id="picName"
            name="picName"
            autoComplete="name"
            maxLength={100}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="position">Jabatan (opsional)</Label>
          <Input
            id="position"
            name="position"
            maxLength={100}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="phone">Nomor WhatsApp PIC</Label>
          <Input
            id="phone"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            placeholder="081234567890"
            maxLength={20}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="email">Email (opsional)</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@instansi.go.id"
            maxLength={120}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="needType">Jenis kebutuhan</Label>
          <select
            id="needType"
            name="needType"
            className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus mt-2 h-11 w-full border px-3 text-sm outline-none focus-visible:ring-2"
          >
            {needOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="quantity">Perkiraan jumlah</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={100000}
            defaultValue={50}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="eventDate">Tanggal acara</Label>
          <Input
            id="eventDate"
            name="eventDate"
            type="date"
            min={today}
            className="mt-2"
          />
        </div>
        <div>
          <Label htmlFor="budget">Anggaran (opsional)</Label>
          <Input
            id="budget"
            name="budget"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            placeholder="Contoh: 2500000"
            className="mt-2"
          />
          <p className="text-muted-foreground mt-1 text-xs">
            Isi angka rupiah tanpa titik, bila sudah ada pagu.
          </p>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="notes">Kebutuhan khusus</Label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            maxLength={1000}
            className="border-border bg-surface text-foreground placeholder:text-muted-foreground focus-visible:border-focus focus-visible:ring-focus mt-2 w-full border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
            placeholder="Contoh: 60 snack box dan 20 nasi box, pengiriman pagi, invoice atas nama instansi"
          />
        </div>
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" className="mt-0.5" />
        <span className="text-muted-foreground">
          Saya setuju data ini digunakan untuk menindaklanjuti permintaan
          penawaran sesuai{" "}
          <a
            href="/kebijakan-privasi"
            className="text-link font-medium underline underline-offset-2"
            target="_blank"
            rel="noreferrer"
          >
            Kebijakan Privasi
          </a>
          .
        </span>
      </label>

      <Button type="submit" disabled={pending}>
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : null}
        {pending ? "Mengirim permintaan…" : "Kirim Permintaan Penawaran"}
      </Button>
      <p className="text-muted-foreground text-xs">
        Data yang dikirim belum menjadi pesanan. Admin akan menghubungi PIC
        untuk mengonfirmasi spesifikasi, harga, dan ketersediaan.
      </p>
    </form>
  );
}
