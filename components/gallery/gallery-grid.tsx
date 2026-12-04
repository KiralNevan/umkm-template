"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import type { PublicGalleryItem } from "@/lib/queries/galleries";
import { cn } from "@/lib/utils";

export type GalleryLabels = Record<"TAMPAHAN" | "HANTARAN" | "PARCEL", string>;

function priceLabel(item: PublicGalleryItem) {
  if (item.priceMin !== null && item.priceMax !== null) {
    return `${formatRupiah(item.priceMin)} – ${formatRupiah(item.priceMax)}`;
  }
  if (item.priceMin !== null) return `Mulai ${formatRupiah(item.priceMin)}`;
  if (item.priceMax !== null) return `Sampai ${formatRupiah(item.priceMax)}`;
  return "Hubungi admin untuk harga";
}

export function GalleryGrid({
  items,
  whatsapp,
  labels,
}: {
  items: PublicGalleryItem[];
  whatsapp: string;
  labels: GalleryLabels;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (selected === null) return;

    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowRight") {
        setSelected((current) =>
          current === null ? null : (current + 1) % items.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setSelected((current) =>
          current === null ? null : (current - 1 + items.length) % items.length,
        );
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selected, items.length]);

  const active = selected !== null ? items[selected] : null;

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(index)}
            className="group border-control-border bg-surface focus-visible:ring-focus overflow-hidden border text-left focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <div className="relative overflow-hidden">
              <Image
                src={item.imageUrl}
                alt={item.imageAlt ?? item.title}
                width={640}
                height={800}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                className="from-ink/60 absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t to-transparent"
                aria-hidden="true"
              />
              <span className="label-sans text-cream absolute bottom-3 left-3">
                {labels[item.category] ?? item.category}
              </span>
              {item.isSeasonal ? (
                <span className="bg-red text-cream label-sans absolute top-3 right-3 px-2 py-1">
                  Musiman
                </span>
              ) : null}
            </div>
            <div className="p-5">
              <h3 className="text-cocoa font-display text-xl leading-tight tracking-[-0.02em]">
                {item.title}
              </h3>
              {item.caption ? (
                <p className="text-muted-foreground font-body mt-1 line-clamp-2 text-sm">
                  {item.caption}
                </p>
              ) : null}
              <p className="text-cocoa mt-3 font-sans text-sm font-medium">
                {priceLabel(item)}
              </p>
            </div>
          </button>
        ))}
      </div>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          className="bg-ink/70 fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <div className="bg-surface border-cream/20 relative w-full max-w-4xl overflow-hidden border">
            <button
              ref={closeRef}
              type="button"
              onClick={() => setSelected(null)}
              className="bg-cream/90 text-cocoa hover:bg-red hover:text-cream focus-visible:ring-focus absolute top-3 right-3 z-10 flex size-11 items-center justify-center transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
              aria-label="Tutup"
            >
              <X className="size-5" aria-hidden="true" />
            </button>

            <div className="grid md:grid-cols-[1.2fr_1fr]">
              <Image
                src={active.imageUrl}
                alt={active.imageAlt ?? active.title}
                width={1200}
                height={900}
                className="max-h-[70dvh] w-full object-cover"
              />
              <div className="flex flex-col p-5 md:p-6">
                <p className="label-sans text-red">
                  {labels[active.category] ?? active.category}
                </p>
                <h2 className="text-cocoa font-display mt-3 text-3xl leading-tight tracking-[-0.03em]">
                  {active.title}
                </h2>
                {active.caption ? (
                  <p className="text-muted-foreground font-body mt-3 text-sm leading-relaxed">
                    {active.caption}
                  </p>
                ) : null}
                <p className="text-cocoa mt-5 font-sans text-lg font-medium">
                  {priceLabel(active)}
                </p>
                <p className="text-muted-foreground font-body mt-1 text-xs">
                  Isi final dikonfirmasi admin sesuai ketersediaan.
                </p>

                <div className="mt-auto flex flex-col gap-2 pt-5">
                  <a
                    href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                      `Halo, saya tertarik dengan ${active.title} (${labels[active.category] ?? active.category}). Boleh info isi dan harganya?`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "wa" })}
                  >
                    Tanya Paket Ini via WhatsApp
                  </a>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelected(
                          (selected! - 1 + items.length) % items.length,
                        )
                      }
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "icon" }),
                        "flex-1",
                      )}
                      aria-label="Item sebelumnya"
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelected((selected! + 1) % items.length)
                      }
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "icon" }),
                        "flex-1",
                      )}
                      aria-label="Item berikutnya"
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
