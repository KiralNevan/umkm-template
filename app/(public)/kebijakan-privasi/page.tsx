import { PageIntro } from "@/components/layout/page-intro";
import { brand, brandTitle } from "@/lib/brand";
import { getSettings } from "@/lib/settings";

export const metadata = {
  title: { absolute: brandTitle("Kebijakan Privasi") },
  description: `Kebijakan privasi ${brand.name}.`,
  alternates: { canonical: "/kebijakan-privasi" },
};

export default async function KebijakanPrivasiPage() {
  const settings = await getSettings();

  return (
    <>
      <PageIntro
        eyebrow="Privasi"
        title="Kebijakan privasi."
        description="Kami hanya menggunakan data yang Anda kirim untuk menindaklanjuti permintaan pesanan atau penawaran."
      />

      <div className="text-muted-foreground mx-auto max-w-3xl space-y-8 px-5 py-10 text-sm leading-relaxed lg:py-14">
        <section>
          <h2 className="text-cocoa font-display text-xl">
            Data yang dikumpulkan
          </h2>
          <p className="mt-2">
            Nama, nomor WhatsApp, email (opsional), instansi (opsional), detail
            pesanan, dan tanggal acara yang Anda kirim melalui formulir.
          </p>
        </section>

        <section>
          <h2 className="text-cocoa font-display text-xl">Tujuan penggunaan</h2>
          <p className="mt-2">
            Data digunakan untuk menghubungi Anda, menyiapkan penawaran,
            merencanakan produksi, dan menindaklanjuti pesanan.
          </p>
        </section>

        <section>
          <h2 className="text-cocoa font-display text-xl">Pihak ketiga</h2>
          <p className="mt-2">
            Data dapat diproses oleh penyedia layanan yang kami gunakan: Vercel
            (hosting), Neon (database), Vercel Blob (penyimpanan file), Resend
            (email notifikasi), dan Upstash (pembatasan laju permintaan). Mereka
            hanya memproses data sesuai kebutuhan layanan.
          </p>
        </section>

        <section>
          <h2 className="text-cocoa font-display text-xl">Masa retensi</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              Data permintaan: 12 bulan setelah pesanan selesai atau dibatalkan.
            </li>
            <li>Log audit perubahan: 24 bulan.</li>
            <li>Log akses keamanan: 90 hari.</li>
            <li>
              Permintaan yang masih ditindaklanjuti disimpan sampai selesai.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-cocoa font-display text-xl">Hak Anda</h2>
          <p className="mt-2">
            Anda dapat meminta akses, koreksi, atau penghapusan data, serta
            menarik persetujuan. Kami akan memverifikasi identitas sebelum
            memproses permintaan.
          </p>
        </section>

        <section>
          <h2 className="text-cocoa font-display text-xl">
            Cookie & analytics
          </h2>
          <p className="mt-2">
            Kami hanya menggunakan cookie yang diperlukan untuk login admin dan
            keamanan. Saat ini belum ada analytics pihak ketiga yang aktif. Bila
            analytics diaktifkan, kami akan memilih layanan yang tidak memakai
            cookie iklan dan tidak mengirim data pribadi.
          </p>
        </section>

        <section>
          <h2 className="text-cocoa font-display text-xl">Kontak</h2>
          <p className="mt-2">
            Untuk pertanyaan atau permintaan penghapusan data, hubungi{" "}
            <a
              href={`https://wa.me/${settings.contact.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link font-semibold underline-offset-4 hover:underline"
            >
              WhatsApp admin
            </a>
            .
          </p>
        </section>

        <p className="text-muted-foreground text-xs">
          Terakhir diperbarui: 3 Desember 2026. Dokumen ini akan ditinjau ulang
          sebelum peluncuran dan setiap ada perubahan layanan.
        </p>
      </div>
    </>
  );
}
