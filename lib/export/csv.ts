import type { ExportReceiptRow, ReceiptRow } from "@/types/receipt";

export const EXPORT_COLUMNS = [
  "Date",
  "Merchant",
  "Category",
  "Total",
  "Tax",
  "Currency",
  "Notes",
  "Source filename",
] as const;

export function receiptRowsToExportRows(rows: ReceiptRow[]): ExportReceiptRow[] {
  return rows.map((row) => ({
    date: row.date,
    merchant: row.merchant,
    category: row.category,
    total: row.total,
    tax: row.tax,
    currency: row.currency || "USD",
    notes: row.notes,
    sourceFilename: row.sourceFilename,
  }));
}

export function generateReceiptsCsv(rows: ExportReceiptRow[]) {
  const lines = [
    EXPORT_COLUMNS.map(escapeCsvCell).join(","),
    ...rows.map((row) =>
      [
        row.date,
        row.merchant,
        row.category,
        formatNumberCell(row.total),
        formatNumberCell(row.tax),
        row.currency || "USD",
        row.notes,
        row.sourceFilename,
      ]
        .map(escapeCsvCell)
        .join(","),
    ),
  ];

  return lines.join("\r\n");
}

export function receiptExportFilename(extension: "csv" | "xlsx", date = new Date()) {
  const stamp = date.toISOString().slice(0, 10);
  return `receiptflow-receipts-${stamp}.${extension}`;
}

function formatNumberCell(value: number | null) {
  return value === null ? "" : String(value);
}

function escapeCsvCell(value: string | number) {
  const text = String(value);

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}
