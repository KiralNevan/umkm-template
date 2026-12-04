import { auth } from "@/auth";
import { brand } from "@/lib/brand";
import { getDb } from "@/lib/db";
import { buildPriceListData, type PriceListData } from "@/lib/price-list";
import { renderPriceListPdf } from "@/lib/price-list-pdf";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: idParam } = await context.params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) {
    return new Response("Not found", { status: 404 });
  }

  const row = await getDb().priceList.findUnique({ where: { id } });
  if (!row) {
    return new Response("Not found", { status: 404 });
  }

  if (!row.isActive) {
    const session = await auth();
    if (!session?.user) {
      return new Response("Not found", { status: 404 });
    }
  }

  let data: PriceListData;
  if (row.data && typeof row.data === "object" && !Array.isArray(row.data)) {
    data = row.data as unknown as PriceListData;
  } else {
    data = await buildPriceListData({
      version: row.version,
      validFrom: row.validFrom.toISOString().slice(0, 10),
      validUntil: row.validUntil?.toISOString().slice(0, 10) ?? null,
    });
  }

  const pdf = await renderPriceListPdf(data);
  const filename = `daftar-harga-${brand.slug}-${row.version.replace(/[^A-Za-z0-9._-]/g, "-")}.pdf`;

  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": row.isActive
        ? "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800"
        : "private, no-store",
    },
  });
}
