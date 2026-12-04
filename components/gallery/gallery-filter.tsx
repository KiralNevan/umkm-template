import Link from "next/link";

import type { GalleryLabels } from "@/components/gallery/gallery-grid";
import { cn } from "@/lib/utils";

export function GalleryFilter({
  active,
  labels,
}: {
  active?: string;
  labels: GalleryLabels;
}) {
  const filters = [
    { slug: undefined, label: "Semua" },
    { slug: "tampahan", label: labels.TAMPAHAN },
    { slug: "hantaran", label: labels.HANTARAN },
    { slug: "parcel", label: labels.PARCEL },
  ] as const;

  return (
    <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter galeri">
      {filters.map((filter) => {
        const href = filter.slug
          ? `/galeri-acara?kategori=${filter.slug}`
          : "/galeri-acara";
        const isActive = active === filter.slug;
        return (
          <Link
            key={filter.slug ?? "semua"}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "focus-visible:outline-focus inline-flex min-h-10 shrink-0 items-center border px-4 font-sans text-[10px] font-medium tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
              isActive
                ? "cut-corners border-cocoa bg-cocoa text-cream"
                : "border-control-border bg-surface text-cocoa hover:border-cocoa",
            )}
          >
            {filter.label}
          </Link>
        );
      })}
    </div>
  );
}
