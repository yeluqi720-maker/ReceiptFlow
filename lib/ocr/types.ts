import type { ReceiptStatus } from "@/types/receipt";

export type OcrProviderName = "mock" | "openai";

export type OcrFieldName = "merchant" | "date" | "total" | "tax" | "currency" | "category";

export type OcrConfidence = Partial<Record<OcrFieldName, number>>;

export type OcrWarning = {
  field?: OcrFieldName;
  message: string;
  code?: string;
};

export type ReceiptFileInput = {
  id: string;
  file: File | Blob;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  sessionId?: string;
};

export type ReceiptExtractionResult = {
  merchant: string | null;
  date: string | null;
  total: number | null;
  tax: number | null;
  currency: string | null;
  category: string | null;
  notes: string | null;
  confidence: OcrConfidence;
  warnings: string[];
  provider?: OcrProviderName;
  durationMs?: number;
  sourceFilename?: string;
  status?: ReceiptStatus;
};

export type ReceiptExtractionJob = {
  id: string;
  sourceFilename: string;
  status: Exclude<ReceiptStatus, "processing">;
  warnings: string[];
};

export type OcrProviderErrorCode =
  | "ocr_provider_error"
  | "ocr_not_configured"
  | "ocr_timeout"
  | "unsupported_file_type"
  | "file_too_large"
  | "too_many_files"
  | "too_many_pages";

export class OcrProviderError extends Error {
  code: OcrProviderErrorCode;

  constructor(code: OcrProviderErrorCode, message: string) {
    super(message);
    this.name = "OcrProviderError";
    this.code = code;
  }
}
