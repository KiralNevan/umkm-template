import Link from "next/link";

import { FaqForm } from "@/components/admin/faq-form";
import { requireFeature } from "@/lib/features";

export const metadata = { title: "Tambah FAQ" };

export default function NewFaqPage() {
  requireFeature("faq");

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Bantuan
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">Tambah FAQ</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Tulis pertanyaan dan jawaban singkat. Gunakan bahasa yang mudah dipahami
        pelanggan.
      </p>

      <div className="mt-8">
        <FaqForm />
      </div>

      <Link
        href="/admin/faq"
        className="text-muted-foreground hover:text-cocoa mt-6 inline-block text-sm"
      >
        ← Kembali ke FAQ
      </Link>
    </div>
  );
}
