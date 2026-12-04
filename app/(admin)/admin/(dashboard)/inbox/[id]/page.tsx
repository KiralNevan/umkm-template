import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { brand } from "@/lib/brand";
import { inboxEnabled } from "@/lib/features";
import { formatDateId, formatDateTimeId, formatRupiah } from "@/lib/format";
import {
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUS_VARIANTS,
  INQUIRY_TYPE_LABELS,
  isStaleInquiry,
  nextInquiryStatuses,
} from "@/lib/inquiry-status";
import { getInquiryAudit, getInquiryById } from "@/lib/queries/admin-inquiries";
import { buildWaUrl } from "@/lib/whatsapp";

import { updateInquiryNotes, updateInquiryStatus } from "../actions";

export const metadata = { title: "Detail inquiry" };

export const instant = false;

function detailValue(
  details: Record<string, unknown> | null,
  key: string,
): string | null {
  const value = details?.[key];
  return typeof value === "string" ? value : null;
}

export default async function InquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await connection();
  if (!inboxEnabled()) notFound();
  const { id: idParam } = await params;
  const query = await searchParams;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const inquiry = await getInquiryById(id);
  if (!inquiry) notFound();

  const audit = await getInquiryAudit(String(id));
  const details =
    inquiry.details &&
    typeof inquiry.details === "object" &&
    !Array.isArray(inquiry.details)
      ? (inquiry.details as Record<string, unknown>)
      : null;
  const packageName = detailValue(details, "packageName");
  const tier = detailValue(details, "tier");
  const preference = detailValue(details, "preferenceLabel");
  const compositionNote = detailValue(details, "compositionNote");
  const userNotes = detailValue(details, "notes");
  const stale = isStaleInquiry({
    status: inquiry.status,
    createdAt: inquiry.createdAt,
  });
  const transitions = nextInquiryStatuses(inquiry.status);

  const waUrl = buildWaUrl(
    inquiry.phone,
    [
      `Halo ${inquiry.customerName}, kami dari ${brand.name} menindaklanjuti permintaan ${inquiry.code}.`,
      packageName ? `Paket: ${packageName}${tier ? ` (${tier})` : ""}` : null,
      inquiry.eventDate
        ? `Tanggal acara: ${formatDateId(inquiry.eventDate)}`
        : null,
      "Apakah data berikut masih sesuai?",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return (
    <div className="max-w-5xl">
      <Link
        href="/admin/inbox"
        className="text-muted-foreground hover:text-cocoa inline-flex items-center gap-1 text-sm font-medium"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali ke inbox
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-cocoa font-mono text-2xl font-semibold">
              {inquiry.code}
            </h1>
            <Badge variant={INQUIRY_STATUS_VARIANTS[inquiry.status]}>
              {INQUIRY_STATUS_LABELS[inquiry.status]}
            </Badge>
            {stale ? <Badge variant="po">Perlu tindakan</Badge> : null}
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            {INQUIRY_TYPE_LABELS[inquiry.type]} · masuk{" "}
            {formatDateTimeId(inquiry.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "wa", size: "sm" })}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Hubungi via WhatsApp
          </a>
        </div>
      </div>

      {query.saved === "status" ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Status inquiry diperbarui.
        </p>
      ) : null}
      {query.saved === "catatan" ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Catatan internal disimpan.
        </p>
      ) : null}
      {query.error ? (
        <p className="bg-danger/10 text-danger mt-5 rounded-md px-4 py-3 text-sm">
          {query.error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="space-y-6">
          <Card className="p-5 md:p-6">
            <h2 className="text-cocoa text-lg font-semibold">Pemesan</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Nama
                </dt>
                <dd className="text-cocoa mt-1 font-medium">
                  {inquiry.customerName}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Instansi
                </dt>
                <dd className="text-cocoa mt-1">
                  {inquiry.organization ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Telepon
                </dt>
                <dd className="text-cocoa mt-1">{inquiry.phone}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Email
                </dt>
                <dd className="text-cocoa mt-1">{inquiry.email ?? "—"}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5 md:p-6">
            <h2 className="text-cocoa text-lg font-semibold">
              Detail permintaan
            </h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Tanggal acara
                </dt>
                <dd className="text-cocoa mt-1">
                  {inquiry.eventDate ? formatDateId(inquiry.eventDate) : "—"}
                  {inquiry.eventTime ? ` · ${inquiry.eventTime} WIB` : ""}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Metode
                </dt>
                <dd className="text-cocoa mt-1">
                  {inquiry.method === "DELIVERY"
                    ? "Antar"
                    : inquiry.method === "PICKUP"
                      ? "Ambil di toko"
                      : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Jumlah
                </dt>
                <dd className="text-cocoa mt-1">
                  {inquiry.quantity !== null ? `${inquiry.quantity} dus` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs uppercase">
                  Estimasi
                </dt>
                <dd className="text-cocoa mt-1 font-semibold">
                  {inquiry.estimatedTotal !== null
                    ? formatRupiah(inquiry.estimatedTotal)
                    : "—"}
                </dd>
              </div>
              {packageName ? (
                <div>
                  <dt className="text-muted-foreground text-xs uppercase">
                    Paket
                  </dt>
                  <dd className="text-cocoa mt-1">
                    {packageName}
                    {tier ? ` · ${tier}` : ""}
                  </dd>
                </div>
              ) : null}
              {preference ? (
                <div>
                  <dt className="text-muted-foreground text-xs uppercase">
                    Preferensi isian
                  </dt>
                  <dd className="text-cocoa mt-1">{preference}</dd>
                </div>
              ) : null}
              {inquiry.address ? (
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground text-xs uppercase">
                    Alamat pengiriman
                  </dt>
                  <dd className="text-cocoa mt-1 whitespace-pre-line">
                    {inquiry.address}
                  </dd>
                </div>
              ) : null}
              {userNotes ? (
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground text-xs uppercase">
                    Catatan pemesan
                  </dt>
                  <dd className="text-cocoa mt-1 whitespace-pre-line">
                    {userNotes}
                  </dd>
                </div>
              ) : null}
              {compositionNote ? (
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground text-xs uppercase">
                    Catatan isian paket
                  </dt>
                  <dd className="text-muted-foreground mt-1">
                    {compositionNote}
                  </dd>
                </div>
              ) : null}
            </dl>
            <p className="bg-sand/60 text-muted-foreground mt-5 rounded-md px-3 py-2 text-xs">
              Estimasi berasal dari harga paket saat inquiry dibuat dan bukan
              penawaran final. Konfirmasi ulang isian, ongkir, dan pajak sebelum
              mengirim penawaran.
            </p>
          </Card>

          <Card className="p-5 md:p-6">
            <h2 className="text-cocoa text-lg font-semibold">
              Catatan internal
            </h2>
            {inquiry.adminNotes ? (
              <pre className="bg-sand/50 text-cocoa mt-3 max-h-72 overflow-auto rounded-md px-3 py-2 text-xs whitespace-pre-wrap">
                {inquiry.adminNotes}
              </pre>
            ) : (
              <p className="text-muted-foreground mt-2 text-sm">
                Belum ada catatan.
              </p>
            )}
            <form action={updateInquiryNotes} className="mt-4">
              <input type="hidden" name="id" value={inquiry.id} />
              <label
                htmlFor="adminNotes"
                className="text-foreground text-sm font-medium"
              >
                Perbarui catatan
              </label>
              <textarea
                id="adminNotes"
                name="adminNotes"
                defaultValue={inquiry.adminNotes ?? ""}
                rows={5}
                maxLength={5000}
                className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus/30 mt-2 w-full rounded-md border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
                placeholder="Hasil telepon, penawaran, permintaan khusus, alasan pembatalan"
              />
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                className="mt-3"
              >
                Simpan catatan
              </Button>
            </form>
          </Card>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <Card className="p-5">
            <h2 className="text-cocoa text-lg font-semibold">Ubah status</h2>
            <p className="text-muted-foreground mt-1 text-xs">
              Status hanya dapat maju atau dibatalkan, tidak mundur.
            </p>
            {transitions.length === 0 ? (
              <p className="text-muted-foreground mt-3 text-sm">
                Status akhir; tidak ada perubahan lanjutan.
              </p>
            ) : (
              <form action={updateInquiryStatus} className="mt-4 space-y-3">
                <input type="hidden" name="id" value={inquiry.id} />
                <div>
                  <label
                    htmlFor="status"
                    className="text-foreground text-sm font-medium"
                  >
                    Status baru
                  </label>
                  <select
                    id="status"
                    name="status"
                    className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus/30 mt-2 h-11 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-2"
                  >
                    {transitions.map((status) => (
                      <option key={status} value={status}>
                        {INQUIRY_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="note"
                    className="text-foreground text-sm font-medium"
                  >
                    Catatan transisi (opsional)
                  </label>
                  <textarea
                    id="note"
                    name="note"
                    rows={3}
                    maxLength={500}
                    className="border-border bg-surface text-foreground focus-visible:border-focus focus-visible:ring-focus/30 mt-2 w-full rounded-md border px-3 py-2 text-base shadow-sm outline-none focus-visible:ring-2"
                    placeholder="Contoh: sudah dihubungi, menunggu konfirmasi"
                  />
                </div>
                <Button type="submit" size="sm">
                  Simpan status
                </Button>
              </form>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-cocoa text-lg font-semibold">
              Persetujuan data
            </h2>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
              Disetujui {formatDateTimeId(inquiry.consentAt)}
              {inquiry.consentVersion
                ? ` · versi ${inquiry.consentVersion}`
                : ""}
              . Data dipakai hanya untuk menindaklanjuti permintaan ini.
            </p>
          </Card>

          <Card className="p-5">
            <h2 className="text-cocoa text-lg font-semibold">
              Riwayat perubahan
            </h2>
            {audit.length === 0 ? (
              <p className="text-muted-foreground mt-2 text-xs">
                Belum ada perubahan status atau catatan.
              </p>
            ) : (
              <ol className="mt-3 space-y-3">
                {audit.map((entry) => (
                  <li key={entry.id} className="border-border border-l pl-3">
                    <p className="text-cocoa text-xs font-semibold">
                      {entry.action === "UPDATE_STATUS"
                        ? "Perubahan status"
                        : entry.action === "UPDATE_NOTES"
                          ? "Catatan diperbarui"
                          : entry.action}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {formatDateTimeId(entry.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
