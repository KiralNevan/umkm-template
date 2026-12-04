import { Download, Search } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { InquiryStatus, InquiryType } from "@/generated/prisma/client";
import { features, inboxEnabled } from "@/lib/features";
import { formatDateTimeId, formatDateId, formatRupiah } from "@/lib/format";
import {
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUS_VARIANTS,
  INQUIRY_TYPE_LABELS,
  isStaleInquiry,
} from "@/lib/inquiry-status";
import { getInquiries, getInquirySummary } from "@/lib/queries/admin-inquiries";
import { cn } from "@/lib/utils";

export const metadata = { title: "Inbox" };

export const instant = false;

const statuses: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "CONFIRMED",
  "DONE",
  "CANCELLED",
];

const types: InquiryType[] = [
  "CUSTOM_BOX",
  ...(features.b2b ? (["RFQ"] as InquiryType[]) : []),
  "HANTARAN",
];

function queryString(values: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) params.set(key, value);
  }
  const result = params.toString();
  return result ? `?${result}` : "";
}

export default async function AdminInboxPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    type?: string;
    q?: string;
    from?: string;
    to?: string;
    page?: string;
    error?: string;
  }>;
}) {
  await connection();
  if (!inboxEnabled()) notFound();
  const params = await searchParams;
  const status = statuses.includes(params.status as InquiryStatus)
    ? (params.status as InquiryStatus)
    : undefined;
  const type = types.includes(params.type as InquiryType)
    ? (params.type as InquiryType)
    : undefined;
  const q = typeof params.q === "string" ? params.q : undefined;
  const from = /^\d{4}-\d{2}-\d{2}$/.test(params.from ?? "")
    ? params.from
    : undefined;
  const to = /^\d{4}-\d{2}-\d{2}$/.test(params.to ?? "")
    ? params.to
    : undefined;
  const page = Number(params.page) || 1;

  const [result, summary] = await Promise.all([
    getInquiries({ status, type, q, from, to, page }),
    getInquirySummary(),
  ]);

  const exportQuery = queryString({ status, type, q, from, to });
  const hasFilters = Boolean(status || type || q || from || to);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
            Tindak lanjut
          </p>
          <h1 className="text-cocoa mt-2 text-3xl font-semibold">Inbox</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            {features.events && features.b2b
              ? "Semua permintaan dari simulator paket dan formulir instansi."
              : features.events
                ? "Semua permintaan dari simulator paket."
                : "Semua permintaan dari formulir instansi."}{" "}
            Ubah status setelah menghubungi pemesan.
          </p>
        </div>
        <a
          href={`/api/admin/inquiries/export${exportQuery}`}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <Download className="size-4" aria-hidden="true" />
          Ekspor CSV
        </a>
      </div>

      {params.error ? (
        <p className="bg-danger/10 text-danger mt-5 rounded-md px-4 py-3 text-sm">
          {params.error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        <span className="bg-sand text-cocoa rounded-full px-3 py-1 font-medium">
          {summary.newCount} baru
        </span>
        <span className="border-border text-muted-foreground rounded-full border px-3 py-1">
          {summary.activeCount} aktif
        </span>
        {features.b2b ? (
          <span className="border-border text-muted-foreground rounded-full border px-3 py-1">
            {summary.rfqCount} RFQ instansi
          </span>
        ) : null}
        <span className="border-border text-muted-foreground rounded-full border px-3 py-1">
          {summary.total} total
        </span>
      </div>

      <form
        method="get"
        className="border-border bg-surface mt-6 grid gap-3 rounded-lg border p-4 md:grid-cols-2 xl:grid-cols-6"
      >
        <div className="relative xl:col-span-2">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Cari kode, nama, instansi, telepon"
            className="pl-9"
            aria-label="Cari inquiry"
          />
        </div>
        <select
          name="status"
          defaultValue={status ?? ""}
          aria-label="Filter status"
          className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus/30 h-11 rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
        >
          <option value="">Semua status</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {INQUIRY_STATUS_LABELS[item]}
            </option>
          ))}
        </select>
        <select
          name="type"
          defaultValue={type ?? ""}
          aria-label="Filter tipe"
          className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus/30 h-11 rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
        >
          <option value="">Semua tipe</option>
          {types.map((item) => (
            <option key={item} value={item}>
              {INQUIRY_TYPE_LABELS[item]}
            </option>
          ))}
        </select>
        <Input
          type="date"
          name="from"
          defaultValue={from}
          aria-label="Tanggal acara mulai"
        />
        <Input
          type="date"
          name="to"
          defaultValue={to}
          aria-label="Tanggal acara sampai"
        />
        <div className="flex items-center gap-2 md:col-span-2 xl:col-span-6">
          <button type="submit" className={buttonVariants({ size: "sm" })}>
            Terapkan filter
          </button>
          {hasFilters ? (
            <Link
              href="/admin/inbox"
              className="text-link text-sm font-semibold hover:underline"
            >
              Reset
            </Link>
          ) : null}
          <span className="text-muted-foreground ml-auto text-xs">
            {result.total} inquiry · halaman {result.page} dari{" "}
            {result.pageCount}
          </span>
        </div>
      </form>

      <div className="border-border bg-surface mt-6 overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Kode / masuk</th>
                <th className="px-4 py-3 font-semibold">Pemesan</th>
                <th className="px-4 py-3 font-semibold">Tipe</th>
                <th className="px-4 py-3 font-semibold">Acara</th>
                <th className="px-4 py-3 font-semibold">Estimasi</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {result.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-muted-foreground px-4 py-12 text-center"
                  >
                    Belum ada inquiry pada filter ini.
                  </td>
                </tr>
              ) : (
                result.items.map((inquiry) => {
                  const stale = isStaleInquiry({
                    status: inquiry.status,
                    createdAt: inquiry.createdAt,
                  });
                  return (
                    <tr key={inquiry.id} className="align-top">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/inbox/${inquiry.id}`}
                          className="text-link font-mono text-xs font-semibold hover:underline"
                        >
                          {inquiry.code}
                        </Link>
                        <p className="text-muted-foreground mt-1 text-xs">
                          {formatDateTimeId(inquiry.createdAt)}
                        </p>
                        {stale ? (
                          <p className="text-gold-deep mt-1 text-xs font-semibold">
                            Perlu tindakan &gt; 3 hari
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/inbox/${inquiry.id}`}
                          className="text-cocoa font-semibold hover:underline"
                        >
                          {inquiry.customerName}
                        </Link>
                        {inquiry.organization ? (
                          <p className="text-muted-foreground text-xs">
                            {inquiry.organization}
                          </p>
                        ) : null}
                        <p className="text-muted-foreground text-xs">
                          {inquiry.phone}
                        </p>
                      </td>
                      <td className="text-muted-foreground px-4 py-3">
                        {INQUIRY_TYPE_LABELS[inquiry.type]}
                      </td>
                      <td className="px-4 py-3">
                        {inquiry.eventDate ? (
                          <>
                            <p>{formatDateId(inquiry.eventDate)}</p>
                            <p className="text-muted-foreground text-xs">
                              {inquiry.quantity ?? 0} dus
                            </p>
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {inquiry.estimatedTotal !== null
                          ? formatRupiah(inquiry.estimatedTotal)
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={INQUIRY_STATUS_VARIANTS[inquiry.status]}
                        >
                          {INQUIRY_STATUS_LABELS[inquiry.status]}
                        </Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {result.pageCount > 1 ? (
        <nav
          aria-label="Halaman inbox"
          className="mt-5 flex items-center justify-between gap-3"
        >
          <Link
            href={`/admin/inbox${queryString({
              status,
              type,
              q,
              from,
              to,
              page: result.page > 1 ? String(result.page - 1) : undefined,
            })}`}
            aria-disabled={result.page <= 1}
            className={cn(
              buttonVariants({ variant: "secondary", size: "sm" }),
              result.page <= 1 && "pointer-events-none opacity-40",
            )}
          >
            Sebelumnya
          </Link>
          <span className="text-muted-foreground text-sm">
            {result.page} / {result.pageCount}
          </span>
          <Link
            href={`/admin/inbox${queryString({
              status,
              type,
              q,
              from,
              to,
              page:
                result.page < result.pageCount
                  ? String(result.page + 1)
                  : undefined,
            })}`}
            aria-disabled={result.page >= result.pageCount}
            className={cn(
              buttonVariants({ variant: "secondary", size: "sm" }),
              result.page >= result.pageCount &&
                "pointer-events-none opacity-40",
            )}
          >
            Berikutnya
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
