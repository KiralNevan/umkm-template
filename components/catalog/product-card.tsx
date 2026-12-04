import Image from "next/image";
import { ArrowUpRight, MessageCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import type { PublicProduct } from "@/lib/queries/products";
import { cn } from "@/lib/utils";

function statusOf(product: PublicProduct) {
  if (!product.isAvailable) {
    return { label: "Habis", variant: "soldout" as const };
  }
  if (product.orderType === "PO") {
    return { label: "Pre-order", variant: "po" as const };
  }
  return { label: "Tersedia", variant: "ready" as const };
}

export function ProductCard({
  product,
  grabFoodUrl,
  whatsapp,
}: {
  product: PublicProduct;
  grabFoodUrl: string;
  whatsapp: string;
}) {
  const status = statusOf(product);
  const waHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(
    `Halo, saya ingin bertanya tentang ${product.name}.`,
  )}`;

  const readyWithGrab = product.isAvailable && product.orderType === "READY";
  const cta =
    readyWithGrab && grabFoodUrl
      ? {
          label: "Pesan via GrabFood",
          href: grabFoodUrl,
          variant: "primary" as const,
          external: true,
        }
      : {
          label: product.isAvailable ? "Tanya via WhatsApp" : "Tanya stok",
          href: waHref,
          variant: product.isAvailable
            ? ("wa" as const)
            : ("secondary" as const),
          external: true,
        };

  return (
    <article className="group border-border bg-surface flex h-full flex-col overflow-hidden border">
      <div className="relative overflow-hidden">
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.altText}
            width={640}
            height={800}
            sizes="(max-width: 768px) 50vw, 25vw"
            className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="bg-surface-muted aspect-[4/5] w-full" />
        )}
        <div className="absolute top-3 left-3">
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="label-sans text-red">{product.category.name}</p>
        <h3 className="text-cocoa font-display mt-2 text-[1.45rem] leading-[1.05] tracking-[-0.02em]">
          {product.name}
        </h3>
        {product.description ? (
          <p className="text-muted-foreground font-body mt-2 line-clamp-2 text-sm leading-relaxed">
            {product.description}
          </p>
        ) : null}

        <div className="border-border mt-auto border-t pt-4">
          <p className="text-cocoa font-sans text-sm font-medium tracking-[0.02em]">
            {product.priceMax
              ? `${formatRupiah(product.priceMin)} – ${formatRupiah(product.priceMax)}`
              : `Mulai ${formatRupiah(product.priceMin)}`}
          </p>
          <p className="text-muted-foreground font-body mt-1 text-xs">
            per {product.unit}
            {product.priceNote ? ` · ${product.priceNote}` : ""}
          </p>

          <a
            href={cta.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: cta.variant, size: "sm" }),
              "mt-4 w-full",
            )}
          >
            {cta.label}
            {cta.variant === "wa" ? (
              <MessageCircle className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            )}
          </a>

          {readyWithGrab && grabFoodUrl ? (
            <p className="text-muted-foreground font-body mt-2 text-[11px] leading-relaxed">
              Harga dan ketersediaan di GrabFood dapat berbeda.
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
