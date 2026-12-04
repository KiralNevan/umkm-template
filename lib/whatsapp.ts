import { formatDateId, formatRupiah } from "@/lib/format";

export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export type InquiryMessageInput = {
  code: string;
  customerName: string;
  packageName: string;
  tier: string;
  quantity: number;
  eventDate: string;
  eventTime: string;
  method: "PICKUP" | "DELIVERY";
  address?: string | null;
  estimatedTotal: number;
  notes?: string | null;
};

export function buildInquiryMessage(
  input: InquiryMessageInput,
  businessName: string,
): string {
  const method =
    input.method === "PICKUP" ? "Ambil di toko" : "Antar ke alamat";
  const notes = input.notes?.trim() ? input.notes.trim().slice(0, 300) : "-";

  return [
    `Halo ${businessName}, saya ingin memesan.`,
    "",
    `Kode: ${input.code}`,
    `Nama: ${input.customerName}`,
    `Paket: ${input.packageName} — ${input.tier}`,
    `Jumlah: ${input.quantity} dus`,
    `Tanggal: ${formatDateId(input.eventDate)} pukul ${input.eventTime}`,
    `Metode: ${method}`,
    `Alamat: ${input.address?.trim() || "-"}`,
    `Estimasi: ${formatRupiah(input.estimatedTotal)}`,
    `Catatan: ${notes}`,
    "",
    "Saya setuju data ini digunakan untuk menindaklanjuti pesanan.",
  ].join("\n");
}

export function buildWaUrl(phone: string, message: string): string {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}
