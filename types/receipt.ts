export type ExportFormat = "CSV" | "Excel" | "Sheets";

export type PrototypeReceiptStatus = "Processing" | "Ready" | "Needs review" | "Failed";

export type UploadFileStatus = "queued" | "validating" | "ready" | "rejected";

export type UploadFileItem = {
  id: string;
  filename: string;
  status: UploadFileStatus;
  reason?: string;
};

export type ReceiptStatus = "processing" | "ready" | "needs_review" | "failed";

export type ReceiptRow = {
  id: string;
  sourceFilename: string;
  merchant: string;
  date: string;
  category: string;
  total: number | null;
  tax: number | null;
  currency: string;
  notes: string;
  status: ReceiptStatus;
  confidence?: Record<string, number>;
  warnings: string[];
};

export type ExportReceiptRow = {
  date: string;
  merchant: string;
  category: string;
  total: number | null;
  tax: number | null;
  currency: string;
  notes: string;
  sourceFilename: string;
};

export type PrototypeReceiptRow = {
  id: number;
  sourceFilename?: string;
  uploadStatus?: UploadFileStatus;
  merchant: string;
  date: string;
  category: string;
  total: string;
  tax: string;
  status: PrototypeReceiptStatus;
};
