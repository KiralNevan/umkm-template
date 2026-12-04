import Link from "next/link";
import { notFound } from "next/navigation";

import { FaqForm, type FaqFormValues } from "@/components/admin/faq-form";
import { requireFeature } from "@/lib/features";
import { getFaqForEdit } from "@/lib/queries/admin-faqs";

export const metadata = { title: "Edit FAQ" };

export const instant = false;

export default async function EditFaqPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  requireFeature("faq");

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isFinite(id)) notFound();

  const item = await getFaqForEdit(id);
  if (!item) notFound();

  const values: FaqFormValues = {
    id: item.id,
    question: item.question,
    answer: item.answer,
    category: item.category,
    sortOrder: item.sortOrder,
    isActive: item.isActive,
  };

  return (
    <div>
      <p className="text-gold-deep text-xs font-semibold tracking-[0.22em] uppercase">
        Bantuan
      </p>
      <h1 className="text-cocoa mt-2 text-3xl font-semibold">Edit FAQ</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
        Perbarui pertanyaan, jawaban, atau status tampil.
      </p>

      <div className="mt-8">
        <FaqForm item={values} />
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
