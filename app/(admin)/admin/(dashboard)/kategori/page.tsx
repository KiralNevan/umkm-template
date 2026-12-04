import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { features } from "@/lib/features";
import { getAdminCategories } from "@/lib/queries/admin-categories";
import { cn } from "@/lib/utils";

import { toggleCategoryActive, toggleCategorySeasonal } from "./actions";

export const metadata = { title: "Kategori" };

export const instant = false;

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Katalog
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">Kategori</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Atur kategori yang tampil di katalog
        {features.seasonal ? " dan tandai kategori musiman" : ""}. Menonaktifkan
        kategori akan menyembunyikan produknya dari publik.
      </p>

      <div className="border-border bg-surface mt-6 overflow-hidden rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface-muted/70 text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Slug</th>
                <th className="px-4 py-3 font-semibold">Produk</th>
                {features.seasonal ? (
                  <th className="px-4 py-3 font-semibold">Musiman</th>
                ) : null}
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="text-cocoa px-4 py-3 font-semibold">
                    {category.name}
                  </td>
                  <td className="text-muted-foreground px-4 py-3 font-mono text-xs">
                    /{category.slug}
                  </td>
                  <td className="text-muted-foreground px-4 py-3">
                    {category._count.products}
                  </td>
                  {features.seasonal ? (
                    <td className="px-4 py-3">
                      {category.isSeasonal ? (
                        <Badge variant="seasonal">Musiman</Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </td>
                  ) : null}
                  <td className="px-4 py-3">
                    {category.isActive ? (
                      <Badge variant="ready">Aktif</Badge>
                    ) : (
                      <Badge variant="soldout">Nonaktif</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-1">
                      {features.seasonal ? (
                        <form action={toggleCategorySeasonal}>
                          <input type="hidden" name="id" value={category.id} />
                          <input
                            type="hidden"
                            name="next"
                            value={(!category.isSeasonal).toString()}
                          />
                          <button
                            type="submit"
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "sm" }),
                            )}
                          >
                            {category.isSeasonal
                              ? "Jadikan biasa"
                              : "Jadikan musiman"}
                          </button>
                        </form>
                      ) : null}
                      <form action={toggleCategoryActive}>
                        <input type="hidden" name="id" value={category.id} />
                        <input
                          type="hidden"
                          name="next"
                          value={(!category.isActive).toString()}
                        />
                        <button
                          type="submit"
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "sm" }),
                          )}
                        >
                          {category.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
