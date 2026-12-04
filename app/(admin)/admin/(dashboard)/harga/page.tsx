import { Download, FileText } from "lucide-react";
import { connection } from "next/server";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { jakartaDateString } from "@/lib/date";
import { getDb } from "@/lib/db";
import { features, requireFeature } from "@/lib/features";
import { formatDateId, formatDateTimeId } from "@/lib/format";
import { isPriceListExpired } from "@/lib/price-list";
import { getPriceLists } from "@/lib/queries/price-lists";
import { cn } from "@/lib/utils";

import {
  activatePriceList,
  deactivatePriceList,
  publishPriceList,
} from "./actions";

export const metadata = { title: "Daftar Harga" };

export const instant = false;

export default async function AdminPriceListPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await connection();
  requireFeature("priceList");
  const params = await searchParams;
  const [priceLists, productCount, packageCount] = await Promise.all([
    getPriceLists(),
    getDb().product.count({ where: { isAvailable: true } }),
    features.events
      ? getDb().packageTemplate.count({ where: { isActive: true } })
      : null,
  ]);

  const defaultVersion = jakartaDateString().slice(0, 7).replace("-", ".");
  const today = jakartaDateString();
  const priceListSource = features.events
    ? "produk dan paket aktif"
    : "produk aktif";
  const includedData = features.events
    ? `${productCount} produk aktif dan ${packageCount ?? 0} paket aktif`
    : `${productCount} produk aktif`;

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Pengadaan
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">Daftar harga</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Terbitkan PDF harga resmi dari data {priceListSource}. Setiap versi
        menyimpan snapshot data, sehingga versi lama tetap dapat diaudit.
      </p>

      {params.saved === "terbit" ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Versi baru diterbitkan dan dijadikan aktif.
        </p>
      ) : null}
      {params.saved === "aktif" ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Versi dipilih menjadi aktif.
        </p>
      ) : null}
      {params.saved === "nonaktif" ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          Versi dinonaktifkan. Halaman publik tidak menautkan PDF ini.
        </p>
      ) : null}
      {params.error ? (
        <p className="bg-danger/10 text-danger mt-5 rounded-md px-4 py-3 text-sm">
          {params.error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
        <Card className="p-5 md:p-6">
          <div className="flex items-start gap-3">
            <FileText
              className="text-gold-deep mt-1 size-5"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-cocoa text-xl font-semibold">
                Terbitkan versi baru
              </h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Data yang masuk: {includedData}. Harga dan status pajak diambil
                saat tombol ditekan.
              </p>
            </div>
          </div>

          <form
            action={publishPriceList}
            className="mt-5 grid gap-4 sm:grid-cols-2"
          >
            <div>
              <Label htmlFor="version">Versi</Label>
              <Input
                id="version"
                name="version"
                defaultValue={defaultVersion}
                placeholder="2026.12"
                required
                className="mt-2"
              />
              <p className="text-muted-foreground mt-1 text-xs">
                Contoh: 2026.12 atau v1.
              </p>
            </div>
            <div>
              <Label htmlFor="validFrom">Berlaku mulai</Label>
              <Input
                id="validFrom"
                name="validFrom"
                type="date"
                defaultValue={today}
                required
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="validUntil">Berlaku sampai (opsional)</Label>
              <Input
                id="validUntil"
                name="validUntil"
                type="date"
                className="mt-2"
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Terbitkan PDF
              </Button>
            </div>
          </form>
          <p className="text-muted-foreground mt-3 text-xs">
            Penerbitan akan menonaktifkan versi aktif sebelumnya. Pastikan
            harga, MOQ, dan status pajak sudah dikonfirmasi pemilik.
          </p>
        </Card>

        <Card className="p-5">
          <h2 className="text-cocoa text-lg font-semibold">Status publik</h2>
          {priceLists.find((item) => item.isActive) ? (
            <p className="text-muted-foreground mt-2 text-sm">
              PDF aktif dapat diunduh dari halaman{" "}
              <a
                href="/daftar-harga"
                className="text-link font-semibold underline underline-offset-2"
              >
                Daftar Harga
              </a>
              .
            </p>
          ) : (
            <p className="text-muted-foreground mt-2 text-sm">
              Belum ada versi aktif. Halaman daftar harga menampilkan ajakan
              menghubungi admin.
            </p>
          )}
          <p className="text-muted-foreground mt-4 text-xs leading-relaxed">
            PDF memuat seluruh {priceListSource}.
            {features.b2b
              ? " Untuk penawaran khusus per instansi, gunakan inbox RFQ."
              : null}
          </p>
        </Card>
      </div>

      <div className="border-border bg-surface mt-6 overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Versi</th>
                <th className="px-4 py-3 font-semibold">Berlaku</th>
                <th className="px-4 py-3 font-semibold">Diterbitkan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {priceLists.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-muted-foreground px-4 py-12 text-center"
                  >
                    Belum ada versi daftar harga.
                  </td>
                </tr>
              ) : (
                priceLists.map((item) => {
                  const expired = isPriceListExpired(item.validUntil);
                  return (
                    <tr key={item.id}>
                      <td className="text-cocoa px-4 py-3 font-mono font-semibold">
                        {item.version}
                      </td>
                      <td className="text-muted-foreground px-4 py-3">
                        {formatDateId(item.validFrom)}
                        {item.validUntil
                          ? ` – ${formatDateId(item.validUntil)}`
                          : " – seterusnya"}
                        {expired ? (
                          <span className="text-danger ml-1 font-semibold">
                            (kedaluwarsa)
                          </span>
                        ) : null}
                      </td>
                      <td className="text-muted-foreground px-4 py-3">
                        {formatDateTimeId(item.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        {item.isActive ? (
                          <Badge variant="ready">Aktif</Badge>
                        ) : (
                          <Badge variant="default">Arsip</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <a
                            href={`/api/price-list/${item.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "sm" }),
                            )}
                          >
                            <Download className="size-4" aria-hidden="true" />
                            PDF
                          </a>
                          {!item.isActive ? (
                            <form action={activatePriceList}>
                              <input type="hidden" name="id" value={item.id} />
                              <Button type="submit" variant="ghost" size="sm">
                                Aktifkan
                              </Button>
                            </form>
                          ) : (
                            <form action={deactivatePriceList}>
                              <input type="hidden" name="id" value={item.id} />
                              <Button type="submit" variant="ghost" size="sm">
                                Nonaktifkan
                              </Button>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted-foreground mt-3 text-xs">
        {priceLists.length} versi tersimpan. Versi lama tidak ditautkan di
        halaman publik, tetapi tetap dapat diunduh admin melalui arsip.
      </p>
    </div>
  );
}
