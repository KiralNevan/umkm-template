import { Plus } from "lucide-react";

import { PageIntro } from "@/components/layout/page-intro";
import { brand, brandTitle } from "@/lib/brand";
import { requireFeature } from "@/lib/features";
import { getPublicFaqs, type PublicFaq } from "@/lib/queries/faqs";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: { absolute: brandTitle("FAQ") },
  description: `Pertanyaan umum tentang pemesanan, pengiriman, dan pembayaran di ${brand.name}.`,
  alternates: { canonical: "/faq" },
};

function groupFaqs(faqs: PublicFaq[]) {
  const groups = new Map<string, PublicFaq[]>();
  for (const faq of faqs) {
    const key = faq.category?.trim() || "Umum";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(faq);
  }
  return [...groups.entries()];
}

export default async function FaqPage() {
  requireFeature("faq");

  const [faqs, settings] = await Promise.all([getPublicFaqs(), getSettings()]);
  const groups = groupFaqs(faqs);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <PageIntro
        eyebrow="Bantuan"
        title={`FAQ ${brand.name}.`}
        description="Belum menemukan jawaban? Hubungi admin melalui WhatsApp; admin akan mengecek ketersediaan dan kebutuhan acara Anda."
      />

      <div className="mx-auto max-w-4xl px-5 py-10 lg:py-14">
        {faqs.length === 0 ? (
          <div className="border-border bg-surface border px-5 py-12 text-center">
            <p className="text-cocoa font-display text-xl">
              FAQ sedang disiapkan.
            </p>
            <p className="text-muted-foreground font-body mt-2 text-sm">
              Sementara itu, silakan hubungi admin untuk pertanyaan Anda.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {groups.map(([category, items]) => (
              <section key={category}>
                <h2 className="label-sans text-red">{category}</h2>
                <div className="border-border bg-surface mt-3 divide-y border">
                  {items.map((faq) => (
                    <details key={faq.id} className="group px-5 py-5">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
                        <span className="text-cocoa font-display text-lg leading-snug md:text-xl">
                          {faq.question}
                        </span>
                        <Plus
                          className="text-red mt-1 size-4 shrink-0 transition-transform group-open:rotate-45"
                          aria-hidden="true"
                        />
                      </summary>
                      <p className="text-muted-foreground font-body mt-3 max-w-2xl text-sm leading-relaxed md:text-base">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="bg-cocoa text-cream mt-12 flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label-sans text-cream/70">Masih ada pertanyaan?</p>
            <p className="text-cream/75 font-body mt-2 max-w-md text-sm leading-relaxed">
              Admin akan membantu menjawab dan mengecek ketersediaan produk
              maupun tanggal acara.
            </p>
          </div>
          <a
            href={`https://wa.me/${settings.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="border-cream/40 text-cream hover:bg-cream hover:text-cocoa inline-flex min-h-11 shrink-0 items-center border px-4 font-sans text-[10px] font-medium tracking-[0.16em] uppercase transition-colors"
          >
            Hubungi admin
          </a>
        </div>
      </div>
    </>
  );
}
