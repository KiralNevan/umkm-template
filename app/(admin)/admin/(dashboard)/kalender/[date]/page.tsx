import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { CalendarDateForm } from "@/components/admin/calendar-date-form";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CAPACITY_STATUSES, getCapacityForDate } from "@/lib/capacity";
import {
  jakartaDateString,
  jakartaDateTimeInputValue,
  toDbDate,
} from "@/lib/date";
import { getDb } from "@/lib/db";
import { requireFeature } from "@/lib/features";
import { formatDateId } from "@/lib/format";
import {
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUS_VARIANTS,
} from "@/lib/inquiry-status";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

import { deleteCalendarDate } from "../actions";

export const metadata = { title: "Edit tanggal" };

export const instant = false;

export default async function CalendarDatePage({
  params,
  searchParams,
}: {
  params: Promise<{ date: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await connection();
  requireFeature("events");
  const { date } = await params;
  const query = await searchParams;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();

  const db = getDb();
  const [capacity, row, settings, inquiries] = await Promise.all([
    getCapacityForDate(date),
    db.productionCalendar.findUnique({ where: { date: toDbDate(date) } }),
    getSettings(),
    db.inquiry.findMany({
      where: {
        eventDate: toDbDate(date),
        status: { in: [...CAPACITY_STATUSES] },
      },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        code: true,
        customerName: true,
        quantity: true,
        status: true,
      },
    }),
  ]);

  const today = jakartaDateString();
  const isPast = date < today;

  return (
    <div className="max-w-4xl">
      <Link
        href={`/admin/kalender?month=${date.slice(0, 7)}`}
        className="text-muted-foreground hover:text-cocoa inline-flex items-center gap-1 text-sm font-medium"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali ke kalender
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
            Kapasitas tanggal
          </p>
          <h1 className="text-cocoa mt-2 text-3xl font-semibold">
            {formatDateId(date)}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {capacity.usedBoxes} dus terpakai
            {capacity.maxBoxes !== null
              ? ` dari ${capacity.maxBoxes} dus`
              : " · kuota belum diatur"}
            {capacity.source === "default"
              ? " (kuota default)"
              : capacity.source === "unset"
                ? " (belum ada kuota default)"
                : ""}
            .
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {capacity.isClosed ? (
            <Badge variant="soldout">Tanggal tutup</Badge>
          ) : capacity.remaining === null ? (
            <Badge variant="po">Kuota belum diatur</Badge>
          ) : capacity.remaining <= 0 ? (
            <Badge variant="soldout">Penuh</Badge>
          ) : capacity.remaining <= 20 ? (
            <Badge variant="po">Hampir penuh</Badge>
          ) : (
            <Badge variant="ready">Tersedia</Badge>
          )}
        </div>
      </div>

      {query.saved === "1" ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Pengaturan tanggal berhasil disimpan.
        </p>
      ) : null}

      {isPast ? (
        <p className="bg-accent/20 text-gold-deep mt-5 rounded-md px-4 py-3 text-sm">
          Tanggal ini sudah lewat. Perubahan hanya untuk koreksi data dan tidak
          memengaruhi pemesanan baru.
        </p>
      ) : null}

      <Card className="mt-6 p-5 md:p-6">
        <h2 className="text-cocoa text-xl font-semibold">Kuota dan cut-off</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Kuota 0 menutup tanggal. Cut-off memakai waktu Asia/Jakarta.
        </p>
        <div className="mt-5">
          <CalendarDateForm
            date={date}
            maxBoxes={row?.maxBoxes ?? null}
            isClosed={row?.isClosed ?? false}
            cutOffAt={jakartaDateTimeInputValue(capacity.cutOffAt)}
            notes={row?.notes ?? ""}
            usedBoxes={capacity.usedBoxes}
            defaultValue={settings.capacity.defaultMaxBoxes}
          />
        </div>
      </Card>

      <Card className="mt-6 p-5 md:p-6">
        <h2 className="text-cocoa text-xl font-semibold">
          Inquiry aktif pada tanggal ini
        </h2>
        {inquiries.length === 0 ? (
          <p className="text-muted-foreground mt-3 text-sm">
            Belum ada inquiry aktif. Kuota masih utuh.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-muted-foreground text-xs tracking-wide uppercase">
                <tr>
                  <th className="pb-2 font-semibold">Kode</th>
                  <th className="pb-2 font-semibold">Nama</th>
                  <th className="pb-2 font-semibold">Jumlah</th>
                  <th className="pb-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-border divide-y">
                {inquiries.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td className="py-2">
                      <Link
                        href={`/admin/inbox/${inquiry.id}`}
                        className="text-link font-mono text-xs font-semibold hover:underline"
                      >
                        {inquiry.code}
                      </Link>
                    </td>
                    <td className="text-cocoa py-2">{inquiry.customerName}</td>
                    <td className="text-muted-foreground py-2">
                      {inquiry.quantity ?? 0} dus
                    </td>
                    <td className="py-2">
                      <Badge variant={INQUIRY_STATUS_VARIANTS[inquiry.status]}>
                        {INQUIRY_STATUS_LABELS[inquiry.status]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {row ? (
        <form action={deleteCalendarDate} className="mt-6">
          <input type="hidden" name="date" value={date} />
          <p className="text-muted-foreground text-xs">
            Menghapus pengaturan ini membuat tanggal kembali memakai kuota
            default dan cut-off tanpa batas khusus.
          </p>
          <button
            type="submit"
            className={cn(
              buttonVariants({ variant: "secondary", size: "sm" }),
              "mt-2",
            )}
          >
            Hapus pengaturan tanggal
          </button>
        </form>
      ) : null}
    </div>
  );
}
