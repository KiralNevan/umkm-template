import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";

import type { PriceListData } from "@/lib/price-list";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 42;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BOTTOM = 56;

const colors = {
  cocoa: rgb(0.23, 0.16, 0.11),
  muted: rgb(0.42, 0.38, 0.34),
  line: rgb(0.85, 0.8, 0.74),
  sand: rgb(0.96, 0.93, 0.88),
};

function sanitize(value: string): string {
  return value
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replaceAll("’", "'")
    .replaceAll("‘", "'")
    .replaceAll("“", '"')
    .replaceAll("”", '"')
    .replaceAll("…", "...")
    .replaceAll("·", "-")
    .replaceAll("×", "x")
    .replaceAll("\u00a0", " ")
    .replace(/[^\x0A\x20-\xFF]/g, "");
}

export function truncateToWidth(
  text: string,
  maxWidth: number,
  widthOf: (text: string) => number,
): string {
  if (widthOf(text) <= maxWidth) return text;

  const ellipsis = "...";
  if (widthOf(ellipsis) > maxWidth) return "";

  let end = text.length;
  while (end > 0 && widthOf(`${text.slice(0, end)}${ellipsis}`) > maxWidth) {
    end -= 1;
  }

  return `${text.slice(0, end).trimEnd()}${ellipsis}`;
}

function formatRupiah(value: number): string {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

function formatDate(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const rawLine of sanitize(text).split("\n")) {
    const words = rawLine.split(/\s+/).filter(Boolean);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    if (words.length === 0) lines.push("");
  }
  return lines;
}

type TableColumn = {
  label: string;
  width: number;
  align?: "left" | "right";
};

function drawTable(
  doc: PDFDocument,
  pageRef: { page: PDFPage; y: number },
  fonts: { regular: PDFFont; bold: PDFFont },
  brandName: string,
  columns: TableColumn[],
  rows: string[][],
): { page: PDFPage; y: number } {
  const size = 8;
  const lineHeight = 10;
  const padding = 4;
  let page = pageRef.page;
  let y = pageRef.y;

  function drawHeader() {
    let x = MARGIN;
    page.drawRectangle({
      x: MARGIN,
      y: y - 16,
      width: CONTENT_WIDTH,
      height: 16,
      color: colors.sand,
    });
    columns.forEach((column) => {
      const text = sanitize(column.label);
      const textWidth = fonts.bold.widthOfTextAtSize(text, size);
      page.drawText(text, {
        x:
          column.align === "right"
            ? x + column.width - textWidth - padding
            : x + padding,
        y: y - 11,
        size,
        font: fonts.bold,
        color: colors.cocoa,
      });
      x += column.width;
    });
    y -= 20;
  }

  drawHeader();

  for (const row of rows) {
    const cellLines = row.map((cell, index) =>
      wrapText(cell, fonts.regular, size, columns[index].width - padding * 2),
    );
    const height =
      Math.max(1, ...cellLines.map((lines) => lines.length)) * lineHeight +
      padding * 2;

    if (y - height < BOTTOM) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      drawPageHeader(page, fonts, brandName);
      y = PAGE_HEIGHT - 92;
      drawHeader();
    }

    const rowTop = y;
    let x = MARGIN;
    cellLines.forEach((lines, index) => {
      lines.forEach((line, lineIndex) => {
        const textWidth = fonts.regular.widthOfTextAtSize(line, size);
        page.drawText(line, {
          x:
            columns[index].align === "right"
              ? x + columns[index].width - textWidth - padding
              : x + padding,
          y: rowTop - padding - size - lineIndex * lineHeight,
          size,
          font: fonts.regular,
          color: colors.cocoa,
        });
      });
      x += columns[index].width;
    });

    y -= height;
    page.drawLine({
      start: { x: MARGIN, y },
      end: { x: PAGE_WIDTH - MARGIN, y },
      thickness: 0.5,
      color: colors.line,
    });
  }

  return { page, y };
}

function drawPageHeader(
  page: PDFPage,
  fonts: { regular: PDFFont; bold: PDFFont },
  brandName: string,
) {
  const titleSize = 14;
  const title = sanitize(brandName.toUpperCase());
  page.drawText(
    truncateToWidth(title, CONTENT_WIDTH, (value) =>
      fonts.bold.widthOfTextAtSize(value, titleSize),
    ),
    {
      x: MARGIN,
      y: PAGE_HEIGHT - 52,
      size: titleSize,
      font: fonts.bold,
      color: colors.cocoa,
    },
  );
  page.drawText("Daftar Harga Layanan Konsumsi", {
    x: MARGIN,
    y: PAGE_HEIGHT - 70,
    size: 10,
    font: fonts.regular,
    color: colors.muted,
  });
  page.drawLine({
    start: { x: MARGIN, y: PAGE_HEIGHT - 80 },
    end: { x: PAGE_WIDTH - MARGIN, y: PAGE_HEIGHT - 80 },
    thickness: 1,
    color: colors.cocoa,
  });
}

export async function renderPriceListPdf(
  data: PriceListData,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fonts = { regular, bold };
  const brandName = data.brandName || data.entity;

  doc.setTitle(`Daftar Harga ${brandName} ${data.version}`);
  doc.setAuthor(sanitize(data.entity));
  doc.setSubject("Daftar harga layanan konsumsi");
  doc.setCreationDate(new Date());

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  drawPageHeader(page, fonts, brandName);
  let y = PAGE_HEIGHT - 104;

  page.drawText(sanitize(data.entity), {
    x: MARGIN,
    y,
    size: 11,
    font: bold,
    color: colors.cocoa,
  });
  y -= 16;
  for (const line of wrapText(data.address, regular, 9, CONTENT_WIDTH)) {
    page.drawText(line, {
      x: MARGIN,
      y,
      size: 9,
      font: regular,
      color: colors.muted,
    });
    y -= 12;
  }
  page.drawText(
    sanitize(`${data.phone}  |  ${data.email}  |  ${data.taxStatus}`),
    { x: MARGIN, y, size: 9, font: regular, color: colors.muted },
  );
  y -= 28;

  page.drawText(`Versi ${sanitize(data.version)}`, {
    x: MARGIN,
    y,
    size: 12,
    font: bold,
    color: colors.cocoa,
  });
  y -= 16;
  const validity = data.validUntil
    ? `Berlaku ${formatDate(data.validFrom)} sampai ${formatDate(data.validUntil)}`
    : `Berlaku mulai ${formatDate(data.validFrom)}`;
  page.drawText(sanitize(validity), {
    x: MARGIN,
    y,
    size: 9,
    font: regular,
    color: colors.muted,
  });
  y -= 26;

  if (data.products.length > 0) {
    page.drawText("Produk", {
      x: MARGIN,
      y,
      size: 11,
      font: bold,
      color: colors.cocoa,
    });
    y -= 18;
    const result = drawTable(
      doc,
      { page, y },
      fonts,
      brandName,
      [
        { label: "Produk", width: 210 },
        { label: "Satuan", width: 55 },
        { label: "Harga", width: 100, align: "right" },
        { label: "Pajak", width: 65 },
        { label: "MOQ", width: 40, align: "right" },
        { label: "H-", width: 45, align: "right" },
      ],
      data.products.map((product) => [
        `${product.name}\n${product.category}${product.priceNote ? ` - ${product.priceNote}` : ""}`,
        product.unit,
        product.priceMax
          ? `${formatRupiah(product.priceMin)} - ${formatRupiah(product.priceMax)}`
          : formatRupiah(product.priceMin),
        product.taxStatus,
        String(product.minOrder),
        String(product.leadTimeDays),
      ]),
    );
    page = result.page;
    y = result.y - 20;
  }

  if (data.packages.length > 0) {
    if (y < BOTTOM + 80) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      drawPageHeader(page, fonts, brandName);
      y = PAGE_HEIGHT - 104;
    }
    page.drawText("Paket acara", {
      x: MARGIN,
      y,
      size: 11,
      font: bold,
      color: colors.cocoa,
    });
    y -= 18;
    const result = drawTable(
      doc,
      { page, y },
      fonts,
      brandName,
      [
        { label: "Paket", width: 235 },
        { label: "Harga", width: 100, align: "right" },
        { label: "MOQ", width: 45, align: "right" },
        { label: "H-", width: 45, align: "right" },
        { label: "Tambahan", width: 90 },
      ],
      data.packages.map((pkg) => [
        `${pkg.name}\n${pkg.type.replaceAll("_", " ")} - ${pkg.tier}${pkg.compositionNote ? ` - ${pkg.compositionNote}` : ""}`,
        formatRupiah(pkg.basePrice),
        String(pkg.minOrder),
        String(pkg.leadTimeDays),
        [
          pkg.includesPackaging
            ? "Kemasan termasuk"
            : `Kemasan ${formatRupiah(pkg.packagingPrice ?? 0)}`,
          pkg.includesDrink
            ? "Air termasuk"
            : `Air ${formatRupiah(pkg.drinkPrice ?? 0)}`,
        ].join("\n"),
      ]),
    );
    page = result.page;
    y = result.y - 20;
  }

  if (y < BOTTOM + 90) {
    page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    drawPageHeader(page, fonts, brandName);
    y = PAGE_HEIGHT - 104;
  }

  page.drawText("Catatan", {
    x: MARGIN,
    y,
    size: 10,
    font: bold,
    color: colors.cocoa,
  });
  y -= 14;
  const notes = [
    "Harga dapat berubah. Konfirmasi ketersediaan, isian, ongkir, dan pajak sebelum menerbitkan pesanan.",
    "MOQ dan H- mengikuti data paket aktif. Isian final menyesuaikan ketersediaan bahan.",
    `Dokumen ini diunduh pada ${formatDate(data.generatedAt.slice(0, 10))}. Versi ${data.version}.`,
  ];
  for (const note of notes) {
    for (const line of wrapText(note, regular, 8.5, CONTENT_WIDTH)) {
      page.drawText(line, {
        x: MARGIN,
        y,
        size: 8.5,
        font: regular,
        color: colors.muted,
      });
      y -= 11;
    }
  }

  const pages = doc.getPages();
  pages.forEach((item, index) => {
    item.drawLine({
      start: { x: MARGIN, y: 38 },
      end: { x: PAGE_WIDTH - MARGIN, y: 38 },
      thickness: 0.5,
      color: colors.line,
    });
    item.drawText(sanitize(`${data.entity} - ${data.phone} - ${data.email}`), {
      x: MARGIN,
      y: 26,
      size: 7.5,
      font: regular,
      color: colors.muted,
    });
    const label = `Halaman ${index + 1} dari ${pages.length}`;
    const width = regular.widthOfTextAtSize(label, 7.5);
    item.drawText(label, {
      x: PAGE_WIDTH - MARGIN - width,
      y: 26,
      size: 7.5,
      font: regular,
      color: colors.muted,
    });
  });

  return doc.save();
}
