import { auth } from "@/auth";
import type { InquiryStatus, InquiryType } from "@/generated/prisma/client";
import { logAudit } from "@/lib/audit";
import { brand } from "@/lib/brand";
import { jakartaDateString } from "@/lib/date";
import { inboxEnabled } from "@/lib/features";
import { getInquiriesForExport } from "@/lib/queries/admin-inquiries";

const statuses: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "CONFIRMED",
  "DONE",
  "CANCELLED",
];

const types: InquiryType[] = ["CUSTOM_BOX", "RFQ", "HANTARAN"];

function csvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!inboxEnabled()) {
    return new Response("Not found", { status: 404 });
  }

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status");
  const typeParam = url.searchParams.get("type");
  const from = url.searchParams.get("from") ?? undefined;
  const to = url.searchParams.get("to") ?? undefined;
  const q = url.searchParams.get("q") ?? undefined;

  const rows = await getInquiriesForExport({
    status: statuses.includes(statusParam as InquiryStatus)
      ? (statusParam as InquiryStatus)
      : undefined,
    type: types.includes(typeParam as InquiryType)
      ? (typeParam as InquiryType)
      : undefined,
    q,
    from: /^\d{4}-\d{2}-\d{2}$/.test(from ?? "") ? from : undefined,
    to: /^\d{4}-\d{2}-\d{2}$/.test(to ?? "") ? to : undefined,
  });

  const header = [
    "kode",
    "tipe",
    "status",
    "nama",
    "instansi",
    "telepon",
    "email",
    "tanggal_acara",
    "jumlah",
    "estimasi",
    "dibuat",
  ];

  const lines = [
    header.map(csvCell).join(","),
    ...rows.map((row) =>
      [
        row.code,
        row.type,
        row.status,
        row.customerName,
        row.organization,
        row.phone,
        row.email,
        row.eventDate ? row.eventDate.toISOString().slice(0, 10) : "",
        row.quantity,
        row.estimatedTotal,
        row.createdAt.toISOString(),
      ]
        .map(csvCell)
        .join(","),
    ),
  ];

  await logAudit({
    userId: Number(session.user.id),
    entity: "Inquiry",
    entityId: "export",
    action: "EXPORT_CSV",
    diff: { rows: rows.length, status: statusParam, type: typeParam, from, to },
  });

  const filename = `${brand.slug}-inquiry-${jakartaDateString()}.csv`;

  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
