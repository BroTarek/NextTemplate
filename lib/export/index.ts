/**
 * Export to CSV / Excel / PDF (client-side)
 * =========================================
 *
 * Each format's library is imported ONLY when the user clicks it, so ~1 MB of
 * exceljs/jspdf never weighs on page load.
 *
 * Client-side export suits what the user is looking at (current page, ≤ ~10k
 * rows). For "export everything" (100k+ rows) ask .NET for a file instead:
 * stream it through the BFF (`/api/bff/users/export?format=xlsx`), which
 * forwards Content-Disposition, or generate it in a background job and email
 * a download link.
 *
 * Security: CSV/Excel formula injection. A cell starting with = + - @ is
 * executed as a formula by Excel (e.g. =HYPERLINK("http://evil",...)).
 * sanitizeCell() prefixes such values with a quote.
 */
import type { Locale } from "@/i18n/routing";
import { formatDateTime } from "@/lib/i18n/format";

export type ExportFormat = "csv" | "xlsx" | "pdf";

export interface ExportOptions<T> {
  filename: string;
  rows: T[];
  columns: (keyof T & string)[];
  /** Translated column headers; defaults to the keys */
  headers?: Partial<Record<keyof T & string, string>>;
  locale: Locale;
  timeZone: string;
  title?: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T/;

export function sanitizeCell(value: unknown, locale: Locale, timeZone: string): string | number {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? "✓" : "";
  const text = String(value);
  if (ISO_DATE.test(text)) return formatDateTime(text, locale, timeZone);
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function toMatrix<T>(opts: ExportOptions<T>): { header: string[]; body: (string | number)[][] } {
  return {
    header: opts.columns.map((c) => opts.headers?.[c] ?? c),
    body: opts.rows.map((row) => opts.columns.map((c) => sanitizeCell(row[c], opts.locale, opts.timeZone))),
  };
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportCsv<T>(opts: ExportOptions<T>) {
  const Papa = (await import("papaparse")).default;
  const { header, body } = toMatrix(opts);
  // BOM so Excel opens UTF-8 (Arabic names) correctly.
  const csv = "﻿" + Papa.unparse({ fields: header, data: body });
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${opts.filename}.csv`);
}

export async function exportExcel<T>(opts: ExportOptions<T>) {
  const ExcelJS = (await import("exceljs")).default;
  const { header, body } = toMatrix(opts);
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(opts.title ?? opts.filename, {
    views: [{ state: "frozen", ySplit: 1, rightToLeft: opts.locale === "ar" }],
  });
  sheet.addRow(header).font = { bold: true };
  body.forEach((r) => sheet.addRow(r));
  sheet.columns.forEach((col) => {
    col.width = Math.min(40, Math.max(12, ...(col.values ?? []).map((v) => String(v ?? "").length + 2)));
  });
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: header.length } };
  const buffer = await workbook.xlsx.writeBuffer();
  download(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${opts.filename}.xlsx`);
}

export async function exportPdf<T>(opts: ExportOptions<T>) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const { header, body } = toMatrix(opts);
  const doc = new jsPDF({ orientation: header.length > 5 ? "landscape" : "portrait" });
  doc.setFontSize(14);
  doc.text(opts.title ?? opts.filename, 14, 16);
  // Note: jsPDF's built-in fonts have no Arabic glyphs. For Arabic exports,
  // embed a TTF (doc.addFileToVFS + addFont, e.g. Noto Naskh Arabic) or
  // generate the PDF on the server.
  autoTable(doc, { head: [header], body, startY: 22, styles: { fontSize: 9 }, headStyles: { fillColor: [40, 40, 40] } });
  doc.save(`${opts.filename}.pdf`);
}

export const exporters: Record<ExportFormat, <T>(opts: ExportOptions<T>) => Promise<void>> = {
  csv: exportCsv,
  xlsx: exportExcel,
  pdf: exportPdf,
};
