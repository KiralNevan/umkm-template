"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  Minus,
  Plus,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useActionState } from "react";

import {
  createInquiry,
  checkAvailabilityAction,
} from "@/app/(public)/pesan-paket/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AvailabilityInfo } from "@/lib/capacity";
import { addDaysISO } from "@/lib/date";
import { formatDateId, formatRupiah } from "@/lib/format";
import { estimatePackage } from "@/lib/pricing";
import type { PackageOption } from "@/lib/queries/public-packages";
import { cn } from "@/lib/utils";
import type { InquiryActionState } from "@/lib/validations/inquiry";

const initialState: InquiryActionState = {};

const preferenceOptions = [
  {
    value: "MANIS",
    label: "Manis",
    description: "Lebih banyak isian manis.",
  },
  {
    value: "GURIH",
    label: "Gurih",
    description: "Lebih banyak isian gurih.",
  },
  {
    value: "SEIMBANG",
    label: "Seimbang",
    description: "Campuran isian manis dan gurih.",
  },
] as const;

const steps = ["Paket", "Detail acara", "Konfirmasi"];

function availabilityLabel(status: AvailabilityInfo["status"]): {
  text: string;
  tone: "ok" | "warn" | "bad";
} {
  if (status === "AVAILABLE") return { text: "Tersedia", tone: "ok" };
  if (status === "LIMITED") return { text: "Hampir penuh", tone: "warn" };
  if (status === "CLOSED") return { text: "Tanggal ditutup", tone: "bad" };
  return { text: "Tidak tersedia", tone: "bad" };
}

export function PackageSimulator({
  packages,
  today,
  clientToken,
  typeLabels,
  pickupAddress,
  whatsapp,
  initialPackageId,
}: {
  packages: PackageOption[];
  today: string;
  clientToken: string;
  typeLabels: Record<PackageOption["type"], string>;
  pickupAddress: string;
  whatsapp: string;
  initialPackageId?: number;
}) {
  const initialPackage =
    packages.find((item) => item.id === initialPackageId) ?? packages[0];

  const [step, setStep] = useState(0);
  const [packageId, setPackageId] = useState<number | null>(
    initialPackage?.id ?? null,
  );
  const [quantity, setQuantity] = useState(initialPackage?.minOrder ?? 20);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [method, setMethod] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [address, setAddress] = useState("");
  const [preference, setPreference] = useState<"MANIS" | "GURIH" | "SEIMBANG">(
    "SEIMBANG",
  );
  const [withDrink, setWithDrink] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState<AvailabilityInfo | null>(
    null,
  );
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [state, formAction, pending] = useActionState(
    createInquiry,
    initialState,
  );

  const pkg = packages.find((item) => item.id === packageId) ?? null;
  const drinkAvailable = Boolean(
    pkg && !pkg.includesDrink && pkg.drinkPrice !== null,
  );

  const minDate = pkg
    ? addDaysISO(today, Math.max(0, pkg.leadTimeDays))
    : today;

  const estimate = useMemo(() => {
    if (!pkg) return null;
    return estimatePackage({
      basePrice: pkg.basePrice,
      quantity,
      includesPackaging: pkg.includesPackaging,
      packagingPrice: pkg.packagingPrice,
      includesDrink: pkg.includesDrink,
      drinkPrice: pkg.drinkPrice,
      withDrink,
    });
  }, [pkg, quantity, withDrink]);

  useEffect(() => {
    if (!pkg || !date) return;

    let active = true;
    const timeout = window.setTimeout(async () => {
      if (!active) return;
      setChecking(true);
      const result = await checkAvailabilityAction({
        packageId: pkg.id,
        date,
        quantity,
      });
      if (!active) return;
      setChecking(false);
      if (result.ok) {
        setAvailability(result.availability);
      } else {
        setAvailability(null);
        setError(result.message);
      }
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [pkg, date, quantity]);

  useEffect(() => {
    if (state.ok && state.waUrl) {
      window.open(state.waUrl, "_blank", "noopener,noreferrer");
    }
  }, [state.ok, state.waUrl]);

  function goNext() {
    setError("");
    if (step === 0) {
      if (!pkg) {
        setError("Pilih paket terlebih dahulu.");
        return;
      }
      setQuantity((value) => Math.max(value, pkg.minOrder));
      setStep(1);
      return;
    }

    if (step === 1) {
      if (!pkg) return;
      if (quantity < pkg.minOrder) {
        setError(`Minimal pesanan ${pkg.minOrder} dus.`);
        return;
      }
      if (pkg.maxOrderQuantity !== null && quantity > pkg.maxOrderQuantity) {
        setError(`Maksimal ${pkg.maxOrderQuantity} dus per pesanan.`);
        return;
      }
      if (!date) {
        setError("Pilih tanggal acara.");
        return;
      }
      if (date < minDate) {
        setError(
          `Tanggal paling cepat ${formatDateId(minDate)} (H-${pkg.leadTimeDays}).`,
        );
        return;
      }
      if (!availability?.available) {
        setError("Tanggal yang dipilih belum tersedia. Pilih tanggal lain.");
        return;
      }
      if (method === "DELIVERY" && address.trim().length < 5) {
        setError("Alamat pengiriman wajib diisi minimal 5 karakter.");
        return;
      }
      setStep(2);
    }
  }

  function validateFinal() {
    if (customerName.trim().length < 2) {
      setError("Isi nama pemesan.");
      return false;
    }
    if (!/^(\+?62|0)8[1-9][0-9]{6,11}$/.test(phone.trim())) {
      setError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
      return false;
    }
    if (!consent) {
      setError("Centang persetujuan penggunaan data sebelum mengirim.");
      return false;
    }
    return true;
  }

  async function copyMessage() {
    if (!state.waUrl?.includes("text=")) return;
    try {
      const message = decodeURIComponent(state.waUrl.split("text=")[1] ?? "");
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Pesan tidak dapat disalin otomatis. Salin dari WhatsApp.");
    }
  }

  if (packages.length === 0) {
    return (
      <div className="border-border bg-surface border p-6">
        <h2 className="text-cocoa font-display text-2xl">
          Paket belum tersedia untuk dipesan online.
        </h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          Admin belum menambahkan paket aktif. Sementara itu, kebutuhan acara
          dapat dikonsultasikan langsung agar isian dan tanggal dicek manual.
        </p>
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Halo, saya ingin konsultasi paket acara.")}`}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "wa" }), "mt-4")}
        >
          Konsultasi via WhatsApp
        </a>
      </div>
    );
  }

  if (state.ok) {
    return (
      <div className="border-border bg-surface border p-6 md:p-8">
        <div className="bg-success/10 text-success inline-flex size-12 items-center justify-center">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </div>
        <h2 className="text-cocoa font-display mt-4 text-3xl">
          Pesanan sudah dicatat.
        </h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {state.message}
        </p>
        <div className="bg-sand/60 mt-5 px-4 py-3">
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Kode inquiry
          </p>
          <p className="text-cocoa mt-1 font-mono text-lg font-semibold">
            {state.code}
          </p>
        </div>
        <p className="text-muted-foreground mt-4 text-sm">
          Lanjutkan ke WhatsApp agar admin dapat mengonfirmasi ketersediaan dan
          pembayaran. Pesanan belum menjadi reservasi sampai admin
          mengonfirmasi.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {state.waUrl ? (
            <a
              href={state.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "wa" })}
            >
              Buka WhatsApp
            </a>
          ) : null}
          <Button variant="secondary" onClick={copyMessage}>
            {copied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {copied ? "Pesan disalin" : "Salin pesan"}
          </Button>
        </div>
        {error ? (
          <p className="text-danger mt-3 text-sm" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:pb-0">
      <div>
        <ol
          className="mb-5 flex flex-wrap gap-2"
          aria-label="Langkah pemesanan"
        >
          {steps.map((label, index) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-7 items-center justify-center font-sans text-[10px] font-medium",
                  index === step
                    ? "bg-primary text-primary-foreground"
                    : index < step
                      ? "bg-success/15 text-success"
                      : "bg-sand text-muted-foreground",
                )}
                aria-current={index === step ? "step" : undefined}
              >
                {index < step ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  "text-sm",
                  index === step
                    ? "text-cocoa font-semibold"
                    : "text-muted-foreground",
                )}
              >
                {label}
              </span>
              {index < steps.length - 1 ? (
                <span className="bg-border hidden h-px w-6 sm:block" />
              ) : null}
            </li>
          ))}
        </ol>

        {error ? (
          <div
            role="alert"
            className="bg-danger/10 text-danger mb-4 flex gap-2 px-4 py-3 text-sm"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {error}
          </div>
        ) : null}

        <form action={formAction} className="space-y-5">
          <input type="hidden" name="clientToken" value={clientToken} />
          <input type="hidden" name="packageId" value={pkg?.id ?? ""} />
          <input type="hidden" name="quantity" value={quantity} />
          <input type="hidden" name="eventDate" value={date} />
          <input type="hidden" name="eventTime" value={time} />
          <input type="hidden" name="method" value={method} />
          <input type="hidden" name="address" value={address} />
          <input type="hidden" name="preference" value={preference} />
          <input type="hidden" name="customerName" value={customerName} />
          <input type="hidden" name="phone" value={phone} />
          <input type="hidden" name="notes" value={notes} />
          <input
            type="checkbox"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <section
            hidden={step !== 0}
            className="border-border bg-surface border p-5 md:p-6"
          >
            <h2 className="text-cocoa font-display text-2xl">1. Pilih paket</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Harga dan isian mengikuti paket aktif dari admin. Isian final
              menyesuaikan ketersediaan bahan.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {packages.map((option) => {
                const selected = option.id === packageId;
                return (
                  <label
                    key={option.id}
                    className={cn(
                      "focus-within:outline-focus cursor-pointer border p-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2",
                      selected
                        ? "border-primary bg-sand/70 ring-primary/20 ring-2"
                        : "border-control-border hover:border-clay/60 bg-surface",
                    )}
                  >
                    <input
                      type="radio"
                      name="packageChoice"
                      value={option.id}
                      checked={selected}
                      onChange={() => {
                        setPackageId(option.id);
                        setQuantity((value) =>
                          Math.max(value, option.minOrder),
                        );
                        setAvailability(null);
                        const url = new URL(window.location.href);
                        url.searchParams.set("paket", String(option.id));
                        window.history.replaceState(null, "", url);
                      }}
                      className="sr-only"
                    />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="label-sans text-red">
                          {typeLabels[option.type]}
                        </p>
                        <p className="text-cocoa font-display mt-1 text-xl">
                          {option.tier}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {option.name}
                        </p>
                      </div>
                      {selected ? (
                        <span className="bg-primary text-primary-foreground flex size-5 items-center justify-center">
                          <Check className="size-3" aria-hidden="true" />
                        </span>
                      ) : null}
                    </div>
                    <p className="text-cocoa mt-3 font-sans text-sm font-medium">
                      {formatRupiah(option.basePrice)}
                      <span className="text-muted-foreground text-xs font-normal">
                        {" "}
                        / dus
                      </span>
                    </p>
                    <p className="text-muted-foreground mt-2 text-xs">
                      Min. {option.minOrder} dus · H-{option.leadTimeDays}
                    </p>
                    {option.compositionNote ? (
                      <p className="text-muted-foreground mt-2 line-clamp-3 text-xs">
                        {option.compositionNote}
                      </p>
                    ) : null}
                  </label>
                );
              })}
            </div>
          </section>

          <section
            hidden={step !== 1}
            className="border-border bg-surface border p-5 md:p-6"
          >
            <h2 className="text-cocoa font-display text-2xl">
              2. Detail acara
            </h2>
            <div className="mt-5 grid gap-5">
              <div>
                <Label htmlFor="quantity">Jumlah dus</Label>
                <div className="mt-2 flex max-w-xs items-center gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() =>
                      setQuantity((value) =>
                        Math.max(pkg?.minOrder ?? 1, value - 1),
                      )
                    }
                    aria-label="Kurangi jumlah"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </Button>
                  <Input
                    id="quantity"
                    type="number"
                    inputMode="numeric"
                    min={pkg?.minOrder ?? 1}
                    max={pkg?.maxOrderQuantity ?? undefined}
                    value={quantity}
                    onChange={(event) =>
                      setQuantity(Math.max(0, Number(event.target.value) || 0))
                    }
                    className="text-center"
                  />
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={() =>
                      setQuantity((value) =>
                        Math.min(
                          pkg?.maxOrderQuantity ?? Number.MAX_SAFE_INTEGER,
                          value + 1,
                        ),
                      )
                    }
                    aria-label="Tambah jumlah"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </Button>
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  Minimal {pkg?.minOrder ?? 1} dus
                  {pkg?.maxOrderQuantity
                    ? ` · maksimal ${pkg.maxOrderQuantity} dus`
                    : ""}
                  .
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="eventDate">Tanggal acara</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={date}
                    min={minDate}
                    onChange={(event) => {
                      setDate(event.target.value);
                      setAvailability(null);
                    }}
                    className="mt-2"
                  />
                  <p className="text-muted-foreground mt-1 text-xs">
                    Paling cepat {formatDateId(minDate)} (H-
                    {pkg?.leadTimeDays ?? 0}).
                  </p>
                </div>
                <div>
                  <Label htmlFor="eventTime">Jam acara</Label>
                  <Input
                    id="eventTime"
                    type="time"
                    value={time}
                    min="06:00"
                    max="21:00"
                    onChange={(event) => setTime(event.target.value)}
                    className="mt-2"
                  />
                  <p className="text-muted-foreground mt-1 text-xs">
                    Antara 06.00 dan 21.00 WIB.
                  </p>
                </div>
              </div>

              <div aria-live="polite">
                {checking ? (
                  <p className="text-muted-foreground flex items-center gap-2 text-sm">
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                    Memeriksa ketersediaan…
                  </p>
                ) : availability ? (
                  <AvailabilityNotice
                    availability={availability}
                    onPick={(nextDate) => {
                      setDate(nextDate);
                      setAvailability(null);
                    }}
                  />
                ) : date ? (
                  <p className="text-muted-foreground flex items-center gap-2 text-sm">
                    <Info className="size-4" aria-hidden="true" />
                    Ketersediaan akan diperiksa setelah tanggal dipilih.
                  </p>
                ) : null}
              </div>

              <fieldset>
                <legend className="text-foreground text-sm font-medium">
                  Metode
                </legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <label
                    className={cn(
                      "focus-within:outline-focus flex cursor-pointer items-start gap-3 border p-3 text-sm focus-within:outline-2 focus-within:outline-offset-2",
                      method === "PICKUP"
                        ? "border-primary bg-sand/60"
                        : "border-control-border",
                    )}
                  >
                    <input
                      type="radio"
                      name="methodChoice"
                      value="PICKUP"
                      checked={method === "PICKUP"}
                      onChange={() => setMethod("PICKUP")}
                      className="mt-1"
                    />
                    <span>
                      <span className="text-cocoa font-medium">
                        Ambil di toko
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        {pickupAddress}
                      </span>
                    </span>
                  </label>
                  <label
                    className={cn(
                      "focus-within:outline-focus flex cursor-pointer items-start gap-3 border p-3 text-sm focus-within:outline-2 focus-within:outline-offset-2",
                      method === "DELIVERY"
                        ? "border-primary bg-sand/60"
                        : "border-control-border",
                    )}
                  >
                    <input
                      type="radio"
                      name="methodChoice"
                      value="DELIVERY"
                      checked={method === "DELIVERY"}
                      onChange={() => setMethod("DELIVERY")}
                      className="mt-1"
                    />
                    <span>
                      <span className="text-cocoa flex items-center gap-1 font-medium">
                        <Truck className="size-3.5" aria-hidden="true" />
                        Antar
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        Ongkir dikonfirmasi admin
                      </span>
                    </span>
                  </label>
                </div>
              </fieldset>

              {method === "DELIVERY" ? (
                <div>
                  <Label htmlFor="address">Alamat pengiriman</Label>
                  <textarea
                    id="address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    maxLength={300}
                    rows={3}
                    className="border-border bg-surface text-foreground placeholder:text-muted-foreground focus-visible:border-focus focus-visible:ring-focus mt-2 w-full border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
                    placeholder="Nama gedung, jalan, nomor, kelurahan, kota"
                  />
                </div>
              ) : null}

              <fieldset>
                <legend className="text-foreground text-sm font-medium">
                  Preferensi isian
                </legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {preferenceOptions.map((option) => (
                    <label
                      key={option.value}
                      className={cn(
                        "focus-within:outline-focus cursor-pointer border p-3 text-sm focus-within:outline-2 focus-within:outline-offset-2",
                        preference === option.value
                          ? "border-primary bg-sand/60"
                          : "border-control-border",
                      )}
                    >
                      <input
                        type="radio"
                        name="preferenceChoice"
                        value={option.value}
                        checked={preference === option.value}
                        onChange={() => setPreference(option.value)}
                        className="mr-2"
                      />
                      <span className="text-cocoa font-medium">
                        {option.label}
                      </span>
                      <span className="text-muted-foreground mt-1 block text-xs">
                        {option.description}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {drinkAvailable ? (
                <label className="flex items-start gap-3 border p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={withDrink}
                    onChange={(event) => setWithDrink(event.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    <span className="text-cocoa font-medium">
                      Tambah air minum
                    </span>
                    <span className="text-muted-foreground block text-xs">
                      +{formatRupiah(pkg?.drinkPrice ?? 0)} per dus
                    </span>
                  </span>
                </label>
              ) : null}
            </div>
          </section>

          <section
            hidden={step !== 2}
            className="border-border bg-surface border p-5 md:p-6"
          >
            <h2 className="text-cocoa font-display text-2xl">
              3. Data pemesan
            </h2>
            <div className="mt-5 grid gap-4">
              <div>
                <Label htmlFor="customerName">Nama pemesan</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  autoComplete="name"
                  className="mt-2"
                  maxLength={100}
                />
              </div>
              <div>
                <Label htmlFor="phone">Nomor WhatsApp</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="081234567890"
                  className="mt-2"
                  maxLength={20}
                />
              </div>
              <div>
                <Label htmlFor="notes">Catatan (opsional)</Label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={500}
                  rows={3}
                  className="border-border bg-surface text-foreground placeholder:text-muted-foreground focus-visible:border-focus focus-visible:ring-focus mt-2 w-full border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
                  placeholder="Contoh: tanpa kacang, kartu ucapan, kebutuhan khusus"
                />
              </div>
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-0.5"
                />
                <span className="text-muted-foreground">
                  Saya setuju data ini digunakan untuk menindaklanjuti pesanan
                  sesuai{" "}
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
              <input type="hidden" name="consent" value={consent ? "on" : ""} />
              {state.message && !state.ok ? (
                <p
                  className="bg-danger/10 text-danger px-3 py-2 text-sm"
                  role="alert"
                >
                  {state.message}
                </p>
              ) : null}
              {state.fieldErrors ? (
                <ul className="text-danger list-disc pl-5 text-xs">
                  {Object.entries(state.fieldErrors).map(([field, message]) => (
                    <li key={field}>{message}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                setError("");
                setStep((value) => Math.max(0, value - 1));
              }}
              disabled={step === 0 || pending}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali
            </Button>

            {step < 2 ? (
              <Button onClick={goNext} disabled={pending}>
                Lanjut
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                variant="wa"
                disabled={pending}
                onClick={(event) => {
                  if (!validateFinal()) event.preventDefault();
                }}
              >
                {pending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : null}
                {pending ? "Menyimpan pesanan…" : "Kirim Pesanan ke WhatsApp"}
              </Button>
            )}
          </div>
        </form>
      </div>

      <aside className="border-border bg-surface top-24 border p-5 shadow-sm lg:sticky">
        <p className="label-sans text-red">Ringkasan</p>
        {pkg && estimate ? (
          <>
            <p className="text-cocoa font-display mt-2 text-lg">{pkg.name}</p>
            <p className="text-muted-foreground text-xs">
              {typeLabels[pkg.type]} · {pkg.tier}
            </p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Jumlah</dt>
                <dd className="text-cocoa font-medium">{quantity} dus</dd>
              </div>
              {date ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Tanggal</dt>
                  <dd className="text-cocoa text-right font-medium">
                    {formatDateId(date)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Preferensi</dt>
                <dd className="text-cocoa font-medium">
                  {
                    preferenceOptions.find((item) => item.value === preference)
                      ?.label
                  }
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Metode</dt>
                <dd className="text-cocoa font-medium">
                  {method === "PICKUP" ? "Ambil di toko" : "Antar"}
                </dd>
              </div>
            </dl>

            <div
              className="border-border mt-4 space-y-1.5 border-t pt-4 text-sm"
              aria-live="polite"
            >
              <p className="text-muted-foreground flex justify-between gap-3">
                <span>Subtotal</span>
                <span>{formatRupiah(estimate.subtotal)}</span>
              </p>
              {estimate.packagingTotal > 0 ? (
                <p className="text-muted-foreground flex justify-between gap-3">
                  <span>Kemasan</span>
                  <span>{formatRupiah(estimate.packagingTotal)}</span>
                </p>
              ) : null}
              {estimate.drinkTotal > 0 ? (
                <p className="text-muted-foreground flex justify-between gap-3">
                  <span>Air minum</span>
                  <span>{formatRupiah(estimate.drinkTotal)}</span>
                </p>
              ) : null}
              <p className="text-cocoa flex justify-between gap-3 pt-1 text-base font-semibold">
                <span>Estimasi</span>
                <span>{formatRupiah(estimate.total)}</span>
              </p>
            </div>
            <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
              Estimasi belum termasuk ongkir dan belum menjadi penawaran final.
              Admin akan mengonfirmasi isian, ketersediaan, dan pembayaran.
            </p>
          </>
        ) : (
          <p className="text-muted-foreground mt-2 text-sm">
            Pilih paket untuk melihat estimasi.
          </p>
        )}
      </aside>

      {step < 2 && pkg && estimate ? (
        <div className="border-border bg-surface/95 fixed inset-x-0 bottom-0 z-40 border-t p-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div>
              <p className="text-muted-foreground text-[10px] tracking-wide uppercase">
                Estimasi
              </p>
              <p className="text-cocoa font-semibold">
                {formatRupiah(estimate.total)}
              </p>
            </div>
            <Button onClick={goNext} disabled={pending}>
              Lanjut
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AvailabilityNotice({
  availability,
  onPick,
}: {
  availability: AvailabilityInfo;
  onPick: (date: string) => void;
}) {
  const label = availabilityLabel(availability.status);
  return (
    <div
      className={cn(
        "px-4 py-3 text-sm",
        label.tone === "ok" && "bg-success/10 text-success",
        label.tone === "warn" && "bg-accent/25 text-gold-deep",
        label.tone === "bad" && "bg-danger/10 text-danger",
      )}
    >
      <p className="flex items-center gap-2 font-semibold">
        {label.tone === "ok" ? (
          <CheckCircle2 className="size-4" aria-hidden="true" />
        ) : label.tone === "warn" ? (
          <CalendarDays className="size-4" aria-hidden="true" />
        ) : (
          <AlertCircle className="size-4" aria-hidden="true" />
        )}
        {label.text}
      </p>
      <p className="mt-1 text-xs">
        {availability.available
          ? availability.status === "LIMITED"
            ? "Sisa kapasitas terbatas. Admin akan mengonfirmasi setelah pesanan masuk."
            : "Tanggal dapat dipesan. Konfirmasi akhir tetap dari admin."
          : availability.reason === "LEAD_TIME"
            ? `Tanggal paling cepat ${formatDateId(availability.minDate)}.`
            : availability.reason === "CLOSED"
              ? "Toko menerima pesanan pada tanggal lain."
              : availability.reason === "CUT_OFF"
                ? "Batas pemesanan tanggal ini sudah lewat."
                : "Kapasitas tanggal ini tidak mencukupi."}
      </p>
      {availability.alternatives.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {availability.alternatives.map((alternative) => (
            <button
              key={alternative}
              type="button"
              onClick={() => onPick(alternative)}
              className="border border-current px-3 py-1 font-sans text-[10px] font-medium tracking-[0.12em] uppercase"
            >
              {formatDateId(alternative)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
