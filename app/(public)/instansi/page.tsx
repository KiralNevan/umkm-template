import { randomUUID } from "node:crypto";

import {
  BadgeCheck,
  Building2,
  ClipboardCheck,
  FileText,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { connection } from "next/server";

import { PageIntro } from "@/components/layout/page-intro";
import { RfqForm } from "@/components/rfq/rfq-form";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { brand, brandTitle } from "@/lib/brand";
import { jakartaDateString } from "@/lib/date";
import { features, requireFeature } from "@/lib/features";
import { formatDateId } from "@/lib/format";
import { getActivePriceList } from "@/lib/queries/price-lists";
import { jsonLdString } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: { absolute: brandTitle("Layanan Instansi") },
  description: `Layanan pengadaan dan konsumsi instansi dari ${brand.name}, ${brand.location.city}.`,
  alternates: { canonical: "/instansi" },
};

export const instant = false;

const procurementFaq = [
  {
    question: "Apakah bisa menerima pesanan dalam jumlah besar?",
    answer:
      "Ya. Sampaikan perkiraan jumlah, tanggal acara, dan jenis kebutuhan pada formulir RFQ. Admin akan memeriksa kapasitas produksi dan ketersediaan bahan sebelum memberi penawaran.",
  },
  {
    question: "Dokumen apa yang bisa diminta untuk pengajuan vendor?",
    answer:
      "Minta salinan dokumen vendor dan data pajak melalui admin. Data legal yang tampil di halaman ini mengikuti pengaturan resmi toko dan dapat berbeda per produk.",
  },
  {
    question: "Apakah harga di daftar harga sudah final?",
    answer:
      "Daftar harga adalah acuan yang berlaku pada tanggal yang tertera. Penawaran resmi untuk instansi tetap dikonfirmasi admin setelah spesifikasi, jumlah, alamat, dan jadwal diketahui.",
  },
  {
    question: "Bagaimana cara meminta penawaran?",
    answer:
      "Isi formulir RFQ di halaman ini. Setelah terkirim, Anda menerima nomor referensi. Admin akan menindaklanjuti melalui WhatsApp atau email pada hari kerja berikutnya.",
  },
];

const processSteps = [
  {
    icon: ClipboardCheck,
    title: "Kirim kebutuhan",
    text: "Isi jenis konsumsi, jumlah, tanggal, dan anggaran bila ada.",
  },
  {
    icon: ReceiptText,
    title: "Verifikasi admin",
    text: "Admin memeriksa kapasitas, isian, ongkir, dan status pajak.",
  },
  {
    icon: FileText,
    title: "Penawaran resmi",
    text: "Penawaran dan dokumen vendor dikirim sesuai kebutuhan pengadaan.",
  },
  {
    icon: Truck,
    title: "Konfirmasi produksi",
    text: "Jadwal produksi dan pengiriman dikunci setelah penawaran disetujui.",
  },
];

export default async function InstansiPage() {
  requireFeature("b2b");

  await connection();
  const [settings, priceList] = await Promise.all([
    getSettings(),
    features.priceList ? getActivePriceList() : Promise.resolve(null),
  ]);
  const today = jakartaDateString();
  const usablePriceList = priceList && !priceList.expired ? priceList : null;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: procurementFaq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      {features.faq ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(faqJsonLd) }}
        />
      ) : null}

      <PageIntro
        eyebrow="Layanan instansi"
        title="Konsumsi rapat, seminar, dan pengadaan kantor."
        description={`${brand.name} melayani kebutuhan konsumsi untuk kantor, kampus, dan instansi di ${brand.location.city}. Sampaikan kebutuhan Anda; admin akan memeriksa kapasitas dan menyiapkan penawaran resmi.`}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#rfq" className={buttonVariants()}>
            Minta Penawaran
          </a>
          {features.priceList ? (
            usablePriceList ? (
              <a
                href={`/api/price-list/${usablePriceList.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "secondary" })}
              >
                <FileText className="size-4" aria-hidden="true" />
                Unduh Daftar Harga
              </a>
            ) : (
              <a
                href={`https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent("Halo, saya ingin meminta daftar harga untuk instansi.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "secondary" })}
              >
                Minta Daftar Harga
              </a>
            )
          ) : null}
        </div>
      </PageIntro>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 lg:px-10">
        <div className="border-border grid border-t border-l sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Building2,
              title: "Badan usaha jelas",
              text: `${settings.legal.entity}, ${brand.location.city}.`,
            },
            {
              icon: BadgeCheck,
              title: brand.establishedYear
                ? `Sejak ${brand.establishedYear}`
                : "Profil usaha",
              text: "Pengalaman melayani pesanan harian dan acara.",
            },
            {
              icon: ReceiptText,
              title: "Status pajak",
              text: settings.legal.taxStatus
                ? `${settings.legal.taxStatus}. Konfirmasi per produk pada penawaran.`
                : "Dikonfirmasi pada penawaran.",
            },
            {
              icon: ShieldCheck,
              title: "Dokumen vendor",
              text: "Salinan dokumen tersedia melalui admin.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="border-border border-r border-b p-5 lg:p-6"
              >
                <Icon
                  className="text-gold-deep size-5"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <h2 className="text-cocoa font-display mt-5 text-lg">
                  {item.title}
                </h2>
                <p className="text-muted-foreground font-body mt-1 text-xs leading-relaxed">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <h2 className="text-cocoa font-display text-2xl">
              Informasi vendor
            </h2>
            <dl className="mt-4 grid gap-4 text-sm">
              <div>
                <dt className="text-muted-foreground text-xs tracking-wide uppercase">
                  Nama badan usaha
                </dt>
                <dd className="text-cocoa mt-1 font-medium">
                  {settings.legal.entity}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs tracking-wide uppercase">
                  Alamat
                </dt>
                <dd className="text-cocoa mt-1 flex gap-2">
                  <MapPin
                    className="text-gold-deep mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {settings.legal.address}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs tracking-wide uppercase">
                  Kontak
                </dt>
                <dd className="text-cocoa mt-1 flex flex-col gap-1">
                  <span className="flex items-center gap-2">
                    <Phone
                      className="text-gold-deep size-4"
                      aria-hidden="true"
                    />
                    {settings.contact.phone}
                  </span>
                  <span className="flex items-center gap-2">
                    <Mail
                      className="text-gold-deep size-4"
                      aria-hidden="true"
                    />
                    {settings.contact.email}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground text-xs tracking-wide uppercase">
                  Status pajak tercatat
                </dt>
                <dd className="text-cocoa mt-1">{settings.legal.taxStatus}</dd>
              </div>
            </dl>
            <p className="text-muted-foreground mt-4 text-xs leading-relaxed">
              Status pajak dapat berbeda per produk. NPWP, NIB, dan dokumen
              pendukung lain diminta melalui admin agar data yang diberikan
              sesuai dengan dokumen terbaru.
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-cocoa font-display text-2xl">
              Cakupan dan pengiriman
            </h2>
            <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
              Pengiriman untuk pesanan instansi disepakati berdasarkan alamat,
              jumlah, dan jadwal acara. Sampaikan alamat lengkap pada formulir
              agar admin dapat menghitung ongkir dan waktu tempuh.
            </p>
            <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
              <li className="flex gap-2">
                <span className="bg-gold-deep mt-1.5 size-1.5 shrink-0 rounded-full" />
                Pengiriman di {brand.location.city} dan sekitarnya sesuai
                kesepakatan.
              </li>
              <li className="flex gap-2">
                <span className="bg-gold-deep mt-1.5 size-1.5 shrink-0 rounded-full" />
                Jadwal produksi dikonfirmasi setelah penawaran disetujui.
              </li>
              <li className="flex gap-2">
                <span className="bg-gold-deep mt-1.5 size-1.5 shrink-0 rounded-full" />
                Ongkir, pajak, dan ketentuan pembayaran tercantum pada penawaran
                resmi.
              </li>
            </ul>
            <div className="bg-sand/60 mt-5 px-4 py-3">
              <p className="label-sans text-red">Estimasi respons</p>
              <p className="text-cocoa mt-1 text-sm">
                Kami berupaya merespons pada 1×24 jam kerja. Untuk kebutuhan
                mendesak, hubungi admin via WhatsApp.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {features.priceList ? (
        <section className="mx-auto max-w-[1440px] px-5 pb-16 lg:px-10">
          <div className="border-border bg-sand/40 grid gap-6 border p-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:p-8">
            <div>
              <p className="label-sans text-red">Daftar harga instansi</p>
              <h2 className="text-cocoa font-display mt-2 text-2xl">
                {usablePriceList
                  ? `Versi ${usablePriceList.version}`
                  : "Daftar harga sedang diperbarui."}
              </h2>
              {usablePriceList ? (
                <p className="text-muted-foreground mt-2 text-sm">
                  Berlaku {formatDateId(usablePriceList.validFrom)}
                  {usablePriceList.validUntil
                    ? ` sampai ${formatDateId(usablePriceList.validUntil)}`
                    : " sampai versi berikutnya"}
                  .
                </p>
              ) : (
                <p className="text-muted-foreground mt-2 text-sm">
                  Minta daftar harga terbaru melalui admin. Penawaran khusus
                  instansi disusun setelah kebutuhan dan tanggal acara
                  diketahui.
                </p>
              )}
              {priceList?.expired ? (
                <p className="text-danger mt-2 font-sans text-[10px] tracking-[0.1em] uppercase">
                  Versi terakhir sudah melewati tanggal berlaku. Admin sedang
                  menyiapkan pembaruan.
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              {usablePriceList ? (
                <a
                  href={`/api/price-list/${usablePriceList.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants()}
                >
                  <FileText className="size-4" aria-hidden="true" />
                  Unduh PDF Harga
                </a>
              ) : null}
              <a
                href={`https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent("Halo, saya ingin meminta penawaran khusus untuk instansi.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "secondary" })}
              >
                Minta Penawaran Khusus
              </a>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-[1440px] px-5 pb-16 lg:px-10">
        <h2 className="text-cocoa font-display text-2xl">Alur pengadaan</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <Card key={step.title} className="p-5">
                <div className="flex items-center gap-2">
                  <span className="bg-sand text-gold-deep flex size-8 items-center justify-center">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="label-sans text-muted-foreground">
                    Langkah {index + 1}
                  </span>
                </div>
                <h3 className="text-cocoa font-display mt-3 text-lg">
                  {step.title}
                </h3>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                  {step.text}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 lg:px-10" id="rfq">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <p className="label-sans text-red">Formulir RFQ</p>
            <h2 className="text-cocoa font-display mt-2 text-2xl">
              Minta penawaran resmi.
            </h2>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              Isi data instansi dan kebutuhan konsumsi. Setelah terkirim, Anda
              menerima nomor referensi yang dapat disebutkan saat menghubungi
              admin.
            </p>
            <ul className="text-muted-foreground mt-4 space-y-2 text-sm">
              <li className="flex gap-2">
                <span className="bg-gold-deep mt-1.5 size-1.5 shrink-0 rounded-full" />
                Data hanya dipakai untuk menindaklanjuti permintaan.
              </li>
              <li className="flex gap-2">
                <span className="bg-gold-deep mt-1.5 size-1.5 shrink-0 rounded-full" />
                Permintaan belum menjadi pesanan sampai penawaran disetujui.
              </li>
              <li className="flex gap-2">
                <span className="bg-gold-deep mt-1.5 size-1.5 shrink-0 rounded-full" />
                Untuk dokumen vendor, tuliskan kebutuhan pada kolom catatan.
              </li>
            </ul>
          </div>
          <Card className="p-5 md:p-6">
            <RfqForm today={today} clientToken={randomUUID()} />
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-20 lg:px-10">
        <h2 className="text-cocoa font-display text-2xl">
          Pertanyaan pengadaan
        </h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {procurementFaq.map((item) => (
            <details
              key={item.question}
              className="border-border bg-surface group border p-4"
            >
              <summary className="text-cocoa font-display cursor-pointer list-none text-lg">
                {item.question}
              </summary>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
