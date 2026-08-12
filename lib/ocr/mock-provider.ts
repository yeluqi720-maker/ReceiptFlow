import type { ReceiptExtractionProvider } from "@/lib/ocr/provider";
import { OcrProviderError, type ReceiptExtractionResult, type ReceiptFileInput } from "@/lib/ocr/types";

const readyFixtures: ReceiptExtractionResult[] = [
  {
    merchant: "Home Depot",
    date: "2026-03-02",
    total: 142.88,
    tax: 10.55,
    currency: "USD",
    category: "Office Supplies",
    notes: "",
    confidence: { merchant: 0.97, date: 0.95, total: 0.98, tax: 0.94, currency: 0.9, category: 0.82 },
    warnings: [],
    provider: "mock",
    status: "ready",
  },
  {
    merchant: "Verizon",
    date: "2026-03-04",
    total: 96.12,
    tax: 3.42,
    currency: "USD",
    category: "Utilities",
    notes: "",
    confidence: { merchant: 0.96, date: 0.93, total: 0.95, tax: 0.88, currency: 0.9, category: 0.84 },
    warnings: [],
    provider: "mock",
    status: "ready",
  },
  {
    merchant: "United",
    date: "2026-03-12",
    total: 318.4,
    tax: 0,
    currency: "USD",
    category: "Travel",
    notes: "",
    confidence: { merchant: 0.93, date: 0.91, total: 0.94, tax: 0.76, currency: 0.88, category: 0.86 },
    warnings: [],
    provider: "mock",
    status: "ready",
  },
];

export const mockReceiptExtractionProvider: ReceiptExtractionProvider = {
  name: "mock",
  async extractReceipt(input) {
    const startedAt = Date.now();
    const filename = input.filename.toLowerCase();

    if (isFailedMock(filename)) {
      throw new OcrProviderError("ocr_provider_error", "Mock OCR could not read this receipt.");
    }

    const result = isNeedsReviewMock(filename) ? needsReviewResult(input) : readyResult(input);

    return {
      ...result,
      durationMs: Date.now() - startedAt,
      sourceFilename: input.filename,
    };
  },
};

function readyResult(input: ReceiptFileInput): ReceiptExtractionResult {
  const index = stableIndex(input.filename, readyFixtures.length);
  return readyFixtures[index];
}

function needsReviewResult(input: ReceiptFileInput): ReceiptExtractionResult {
  return {
    merchant: titleFromFilename(input.filename),
    date: null,
    total: null,
    tax: null,
    currency: "USD",
    category: "Other",
    notes: "",
    confidence: { merchant: 0.58, currency: 0.75, category: 0.51 },
    warnings: ["Receipt is unreadable or cropped.", "Date and total need review."],
    provider: "mock",
    status: "needs_review",
  };
}

function isNeedsReviewMock(filename: string) {
  return /review|blurry|unclear|cropped|missing/.test(filename);
}

function isFailedMock(filename: string) {
  return /fail|failed|error|unreadable/.test(filename);
}

function stableIndex(value: string, length: number) {
  const sum = Array.from(value).reduce((total, character) => total + character.charCodeAt(0), 0);
  return sum % length;
}

function titleFromFilename(filename: string) {
  const baseName = filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return baseName ? baseName.replace(/\b\w/g, (letter) => letter.toUpperCase()).slice(0, 40) : "Uploaded receipt";
}
