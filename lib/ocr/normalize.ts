import type { ReceiptExtractionResult } from "@/lib/ocr/types";
import type { ReceiptRow, ReceiptStatus } from "@/types/receipt";

export function normalizeExtractionToReceiptRow(
  result: ReceiptExtractionResult,
  input: { id: string; sourceFilename: string },
): ReceiptRow {
  const warnings = result.warnings ?? [];
  const status = result.status ?? inferStatus(result, warnings);

  return {
    id: input.id,
    sourceFilename: input.sourceFilename,
    merchant: result.merchant ?? "",
    date: result.date ?? "",
    category: result.category ?? "Other",
    total: result.total,
    tax: result.tax,
    currency: result.currency ?? "USD",
    notes: result.notes ?? "",
    status,
    confidence: result.confidence,
    warnings,
  };
}

export function inferStatus(result: ReceiptExtractionResult, warnings: string[]): ReceiptStatus {
  if (result.status) return result.status;
  if (!result.total || !result.date || warnings.length > 0) return "needs_review";
  return "ready";
}
