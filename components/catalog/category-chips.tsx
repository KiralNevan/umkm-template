import Link from "next/link";

import { cn } from "@/lib/utils";
import type { PublicCategory } from "@/lib/queries/products";

function buildHref(category: string | undefined, q: string) {
  const params = new URLSearchParams();
  if (category) params.set("kategori", category);
  if (q) params.set("q", q);
  const query = params.toString();
  return `/katalog${query ? `?${query}` : ""}`;
}

export function CategoryChips({
  categories,
  active,
  q,
}: {
  categories: PublicCategory[];
  active?: string;
  q: string;
}) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1"
      aria-label="Filter kategori"
    >
      <Link
        href={buildHref(undefined, q)}
        aria-current={!active ? "page" : undefined}
        className={cn(
          "inline-flex min-h-10 shrink-0 items-center border px-4 font-sans text-[10px] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          !active
            ? "cut-corners border-cocoa bg-cocoa text-cream"
            : "border-control-border bg-surface text-cocoa hover:border-cocoa",
        )}
      >
        Semua
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={buildHref(category.slug, q)}
          aria-current={active === category.slug ? "page" : undefined}
          className={cn(
            "inline-flex min-h-10 shrink-0 items-center border px-4 font-sans text-[10px] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            active === category.slug
              ? "cut-corners border-cocoa bg-cocoa text-cream"
              : "border-control-border bg-surface text-cocoa hover:border-cocoa",
          )}
        >
          {category.name}
          {category.isSeasonal ? (
            <span
              className="text-red ml-2 size-1.5 rounded-full bg-current"
              aria-hidden="true"
            />
          ) : null}
        </Link>
      ))}
    </div>
  );
}
