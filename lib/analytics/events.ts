export const analyticsEventNames = [
  "landing_view",
  "upload_started",
  "upload_completed",
  "ocr_started",
  "ocr_completed",
  "ocr_failed",
  "review_edited",
  "email_submitted",
  "export_started",
  "export_completed",
  "export_failed",
] as const;

export type AnalyticsEventName = (typeof analyticsEventNames)[number];

export type AnalyticsPayloads = {
  landing_view: {
    path: string;
  };
  upload_started: {
    fileCount: number;
  };
  upload_completed: {
    fileCount: number;
    acceptedCount: number;
    rejectedCount: number;
  };
  ocr_started: {
    fileCount: number;
    provider: "mock" | "openai";
  };
  ocr_completed: {
    rowCount: number;
    provider: "mock" | "openai";
    durationMs?: number;
  };
  ocr_failed: {
    provider: "mock" | "openai";
    errorCode: string;
  };
  review_edited: {
    field: "merchant" | "date" | "category" | "total" | "tax" | "currency" | "notes" | "status";
  };
  email_submitted: {
    exportFormat: "csv" | "xlsx" | "google_sheets";
    receiptCount: number;
  };
  export_started: {
    exportFormat: "csv" | "xlsx" | "google_sheets";
    receiptCount: number;
  };
  export_completed: {
    exportFormat: "csv" | "xlsx" | "google_sheets";
    receiptCount: number;
  };
  export_failed: {
    exportFormat: "csv" | "xlsx" | "google_sheets";
    receiptCount: number;
    errorCode: string;
  };
};

const forbiddenPayloadKeys = new Set([
  "merchant",
  "sourceFilename",
  "filename",
  "rawText",
  "ocrText",
  "receiptText",
  "rows",
  "row",
  "total",
  "tax",
  "notes",
]);

export function trackEvent<TName extends AnalyticsEventName>(name: TName, payload: AnalyticsPayloads[TName]) {
  const safePayload = sanitizeAnalyticsPayload(payload);

  if (process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "true") {
    console.debug("[analytics]", name, safePayload);
  }
}

function sanitizeAnalyticsPayload<TPayload extends Record<string, unknown>>(payload: TPayload) {
  return Object.fromEntries(Object.entries(payload).filter(([key]) => !forbiddenPayloadKeys.has(key)));
}
