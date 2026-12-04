import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";

import { Card } from "@/components/ui/card";
import { jakartaDateString } from "@/lib/date";
import { requireFeature } from "@/lib/features";
import {
  getCalendarMonth,
  monthKey,
  monthLabel,
  monthStartWeekday,
  shiftMonth,
} from "@/lib/queries/calendar";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const metadata = { title: "Kalender" };

export const instant = false;

const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export default async function AdminCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; saved?: string }>;
}) {
  await connection();
  requireFeature("events");
  const params = await searchParams;
  const requested = params.month ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(requested)
    ? requested
    : monthKey();
  const [calendar, settings] = await Promise.all([
    getCalendarMonth(month),
    getSettings(),
  ]);
  const today = jakartaDateString();
  const offset = (monthStartWeekday(month) + 6) % 7;
  const isCurrentMonth = month === today.slice(0, 7);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
            Produksi
          </p>
          <h1 className="text-cocoa mt-2 text-3xl font-semibold">
            Kalender kapasitas
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            Atur kuota dan tanggal tutup. Pemakaian dihitung dari inquiry aktif
            (baru sampai selesai); inquiry batal membebaskan kuota.
          </p>
        </div>
        <Link
          href="/admin/pengaturan"
          className="text-link text-sm font-semibold hover:underline"
        >
          Atur kapasitas default
        </Link>
      </div>

      {params.saved === "dihapus" ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Pengaturan tanggal dihapus; tanggal kembali memakai kuota default.
        </p>
      ) : null}

      {!settings.capacity.confirmed ? (
        <div className="bg-accent/20 text-gold-deep mt-5 flex gap-2 rounded-md px-4 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Kapasitas default belum dikonfirmasi pemilik. Angka kuota di halaman
          ini masih dapat berubah.
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <p className="text-muted-foreground text-sm">Total kuota bulan</p>
          <p className="text-cocoa font-display mt-1 text-2xl font-semibold">
            {calendar.summary.totalQuota.toLocaleString("id-ID")} dus
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-muted-foreground text-sm">Terpakai</p>
          <p className="text-cocoa font-display mt-1 text-2xl font-semibold">
            {calendar.summary.totalUsed.toLocaleString("id-ID")} dus
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-muted-foreground text-sm">Tanggal tutup</p>
          <p className="text-cocoa font-display mt-1 text-2xl font-semibold">
            {calendar.summary.closedDays}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-muted-foreground text-sm">Perlu perhatian</p>
          <p className="text-cocoa font-display mt-1 text-2xl font-semibold">
            {calendar.summary.overbookedDays + calendar.summary.unsetDays}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {calendar.summary.overbookedDays} melebihi kuota ·{" "}
            {calendar.summary.unsetDays} tanpa kuota
          </p>
        </Card>
      </div>

      <div className="border-border bg-surface mt-6 rounded-lg border p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/kalender?month=${shiftMonth(month, -1)}`}
              className="hover:bg-sand inline-flex size-10 items-center justify-center rounded-md"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </Link>
            <h2 className="text-cocoa min-w-44 text-center text-lg font-semibold">
              {monthLabel(month)}
            </h2>
            <Link
              href={`/admin/kalender?month=${shiftMonth(month, 1)}`}
              className="hover:bg-sand inline-flex size-10 items-center justify-center rounded-md"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </Link>
            {!isCurrentMonth ? (
              <Link
                href="/admin/kalender"
                className="text-link ml-2 text-xs font-semibold hover:underline"
              >
                Bulan ini
              </Link>
            ) : null}
          </div>
          <div className="text-muted-foreground flex flex-wrap gap-3 text-xs">
            <span className="flex items-center gap-1">
              <span className="bg-success size-2.5 rounded-full" /> tersedia
            </span>
            <span className="flex items-center gap-1">
              <span className="bg-accent size-2.5 rounded-full" /> hampir penuh
            </span>
            <span className="flex items-center gap-1">
              <span className="bg-danger size-2.5 rounded-full" /> penuh/tutup
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-7 gap-1 text-center">
          {weekdays.map((day) => (
            <div
              key={day}
              className="text-muted-foreground pb-2 text-xs font-semibold"
            >
              {day}
            </div>
          ))}
          {Array.from({ length: offset }, (_, index) => (
            <div key={`blank-${index}`} />
          ))}
          {calendar.days.map((day) => {
            const dayNumber = Number(day.date.slice(8, 10));
            const remaining = day.remaining;
            const full =
              day.isClosed ||
              (day.maxBoxes !== null && (remaining === null || remaining <= 0));
            const limited =
              !full &&
              day.maxBoxes !== null &&
              remaining !== null &&
              remaining <= 20;
            const isToday = day.date === today;
            const overbooked =
              day.maxBoxes !== null && day.usedBoxes > day.maxBoxes;

            return (
              <Link
                key={day.date}
                href={`/admin/kalender/${day.date}`}
                className={cn(
                  "min-h-20 rounded-md border p-1.5 text-left transition-colors sm:min-h-24",
                  isToday
                    ? "border-primary ring-primary/20 ring-2"
                    : "border-border",
                  full
                    ? "bg-danger/5 hover:bg-danger/10"
                    : limited
                      ? "bg-accent/10 hover:bg-accent/20"
                      : "hover:bg-sand/60",
                )}
              >
                <span
                  className={cn(
                    "text-xs font-semibold",
                    isToday ? "text-primary" : "text-cocoa",
                  )}
                >
                  {dayNumber}
                </span>
                <span className="mt-1 block text-[10px] leading-tight sm:text-xs">
                  {day.isClosed ? (
                    <span className="text-danger font-semibold">Tutup</span>
                  ) : overbooked ? (
                    <span className="text-danger font-semibold">
                      {day.usedBoxes}/{day.maxBoxes} (lebih)
                    </span>
                  ) : day.maxBoxes === null ? (
                    <span className="text-muted-foreground">Tanpa kuota</span>
                  ) : (
                    <span
                      className={cn(
                        full
                          ? "text-danger font-semibold"
                          : limited
                            ? "text-gold-deep font-medium"
                            : "text-muted-foreground",
                      )}
                    >
                      {day.usedBoxes}/{day.maxBoxes}
                    </span>
                  )}
                </span>
                {day.notes ? (
                  <span className="text-muted-foreground mt-1 line-clamp-2 block text-[10px] leading-tight">
                    {day.notes}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </div>

      <p className="text-muted-foreground mt-3 text-xs">
        Klik tanggal untuk mengubah kuota, cut-off, atau menutup tanggal. Kuota
        default dipakai bila tanggal belum diatur.
      </p>
    </div>
  );
}
