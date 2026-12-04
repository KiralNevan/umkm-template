import { Plus } from "lucide-react";
import Link from "next/link";

import { DeleteFaqButton } from "@/components/admin/delete-faq-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireFeature } from "@/lib/features";
import { getAdminFaqs } from "@/lib/queries/admin-faqs";
import { cn } from "@/lib/utils";

import { toggleFaqActive } from "./actions";

export const metadata = { title: "FAQ" };

export const instant = false;

export default async function AdminFaqPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  requireFeature("faq");

  const params = await searchParams;
  const saved = typeof params.saved === "string" ? params.saved : "";
  const items = await getAdminFaqs();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
            Bantuan
          </p>
          <h1 className="text-cocoa mt-2 text-3xl font-semibold">FAQ</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
            Kelola pertanyaan yang sering muncul agar admin tidak menjawab hal
            yang sama berulang kali.
          </p>
        </div>
        <Link href="/admin/faq/baru" className={buttonVariants()}>
          <Plus className="size-4" aria-hidden="true" />
          Tambah FAQ
        </Link>
      </div>

      {saved ? (
        <p className="bg-success/10 text-success mt-5 rounded-md px-4 py-3 text-sm font-medium">
          FAQ berhasil {saved}.
        </p>
      ) : null}

      <div className="border-border bg-surface mt-6 overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Pertanyaan</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Urutan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-muted-foreground px-4 py-12 text-center"
                  >
                    Belum ada FAQ. Tambahkan pertanyaan pertama.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="text-cocoa font-semibold">
                        {item.question}
                      </p>
                      <p className="text-muted-foreground mt-1 max-w-xl text-xs">
                        {item.answer}
                      </p>
                    </td>
                    <td className="text-muted-foreground px-4 py-3">
                      {item.category ?? "—"}
                    </td>
                    <td className="text-muted-foreground px-4 py-3">
                      {item.sortOrder}
                    </td>
                    <td className="px-4 py-3">
                      {item.isActive ? (
                        <Badge variant="ready">Aktif</Badge>
                      ) : (
                        <Badge variant="soldout">Nonaktif</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Link
                          href={`/admin/faq/${item.id}`}
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "sm" }),
                          )}
                        >
                          Edit
                        </Link>
                        <form action={toggleFaqActive}>
                          <input type="hidden" name="id" value={item.id} />
                          <input
                            type="hidden"
                            name="next"
                            value={(!item.isActive).toString()}
                          />
                          <button
                            type="submit"
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "sm" }),
                            )}
                          >
                            {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </form>
                        <DeleteFaqButton
                          id={item.id}
                          question={item.question}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted-foreground mt-3 text-xs">
        {items.length} FAQ ditampilkan.
      </p>
    </div>
  );
}
