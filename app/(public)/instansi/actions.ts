"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";

import { brand } from "@/lib/brand";
import { jakartaDateString, toDbDate } from "@/lib/date";
import { getDb } from "@/lib/db";
import { sendInquiryNotification } from "@/lib/email";
import { requireFeature } from "@/lib/features";
import { formatDateId, formatRupiah } from "@/lib/format";
import { generateInquiryCode } from "@/lib/inquiry-code";
import { CONSENT_VERSION } from "@/lib/privacy";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { rfqSchema, type RfqActionState } from "@/lib/validations/rfq";
import { buildWaUrl } from "@/lib/whatsapp";

function toFieldErrors(
  issues: { path: PropertyKey[]; message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

const needLabels = {
  SNACK_BOX: "Snack box",
  NASI_BOX: "Nasi box",
  TAMPAHAN: "Tampahan",
  LAINNYA: "Lainnya",
} as const;

export async function createRfq(
  _previousState: RfqActionState,
  formData: FormData,
): Promise<RfqActionState> {
  requireFeature("b2b");

  if (String(formData.get("website") ?? "").trim().length > 0) {
    return { message: "Permintaan tidak dapat diproses." };
  }

  const requestHeaders = await headers();
  const ip = getClientIp(requestHeaders);
  const limit = await checkRateLimit({
    key: `rfq:${ip}`,
    limit: 5,
    windowSeconds: 24 * 60 * 60,
  });
  if (!limit.success) {
    return {
      message:
        "Terlalu banyak permintaan dari jaringan ini. Hubungi admin via WhatsApp untuk kebutuhan mendesak.",
    };
  }

  const parsed = rfqSchema.safeParse({
    clientToken: formData.get("clientToken"),
    organization: formData.get("organization"),
    picName: formData.get("picName"),
    position: formData.get("position") ?? undefined,
    phone: String(formData.get("phone") ?? "").replace(/[\s-]/g, ""),
    email: formData.get("email") ?? undefined,
    needType: formData.get("needType"),
    quantity: formData.get("quantity"),
    eventDate: formData.get("eventDate"),
    budget: formData.get("budget") ?? undefined,
    notes: formData.get("notes") ?? undefined,
    consent: formData.get("consent") === "on" ? true : undefined,
    website: formData.get("website") ?? undefined,
  });

  if (!parsed.success) {
    return {
      message: "Periksa kembali data permintaan.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    };
  }

  const input = parsed.data;
  const db = getDb();
  const settings = await getSettings();

  const existing = await db.inquiry.findUnique({
    where: { clientToken: input.clientToken },
  });
  if (existing) {
    return successState(
      existing.code,
      existing.organization,
      existing.customerName,
      settings.contact.whatsapp,
    );
  }

  const today = toDbDate(jakartaDateString());
  if (toDbDate(input.eventDate) < today) {
    return {
      message: "Tanggal acara tidak boleh di masa lalu.",
      fieldErrors: { eventDate: "Pilih tanggal hari ini atau setelahnya." },
    };
  }

  const email = input.email === "" ? undefined : input.email;
  const code = generateInquiryCode();
  let created;

  try {
    created = await db.inquiry.create({
      data: {
        code,
        clientToken: input.clientToken,
        customerName: input.picName,
        phone: input.phone,
        email: email ?? null,
        organization: input.organization,
        type: "RFQ",
        status: "NEW",
        eventDate: toDbDate(input.eventDate),
        quantity: input.quantity,
        consentAt: new Date(),
        consentVersion: CONSENT_VERSION,
        details: {
          position: input.position ?? null,
          needType: input.needType,
          needLabel: needLabels[input.needType],
          budget: input.budget ?? null,
          notes: input.notes ?? null,
        },
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      const duplicate = await db.inquiry.findUnique({
        where: { clientToken: input.clientToken },
      });
      if (duplicate) {
        return successState(
          duplicate.code,
          duplicate.organization,
          duplicate.customerName,
          settings.contact.whatsapp,
        );
      }
    }
    console.error("createRfq failed", error);
    return {
      message:
        "Permintaan gagal disimpan. Coba lagi atau hubungi admin via WhatsApp.",
    };
  }

  updateTag("inquiries");

  void sendInquiryNotification({
    code: created.code,
    kind: "RFQ INSTANSI",
    name: created.customerName,
    organization: created.organization,
    phone: created.phone,
    summary: `${needLabels[input.needType]} — ${input.quantity} unit, ${formatDateId(input.eventDate)}${input.budget ? `, anggaran ${formatRupiah(input.budget)}` : ""}`,
  });

  return successState(
    created.code,
    created.organization,
    created.customerName,
    settings.contact.whatsapp,
  );
}

function successState(
  code: string,
  organization: string | null,
  name: string,
  whatsapp: string,
): RfqActionState {
  const waUrl = buildWaUrl(
    whatsapp,
    [
      `Halo ${brand.name}, saya ingin menindaklanjuti RFQ ${code}.`,
      organization ? `Instansi: ${organization}` : null,
      `PIC: ${name}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return {
    ok: true,
    code,
    waUrl,
    message: `Permintaan penawaran sudah kami terima dengan nomor ${code}. Admin akan merespons pada hari kerja berikutnya.`,
  };
}
