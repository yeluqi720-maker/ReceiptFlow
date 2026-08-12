import { generateReceiptsXlsx, receiptXlsxFilename } from "@/lib/export/xlsx";
import { enforceRateLimit, rateLimitError } from "@/lib/rate-limit/limits";
import type { ExportReceiptRow } from "@/types/receipt";

export const runtime = "nodejs";

type ExportRequest = {
  email?: unknown;
  rows?: unknown;
};

export async function POST(request: Request) {
  let payload: ExportRequest;

  try {
    payload = (await request.json()) as ExportRequest;
  } catch {
    return errorResponse("invalid_rows", "Export request must be valid JSON.", 400);
  }

  const validation = validateExportRequest(payload);
  if (!validation.ok) {
    return errorResponse(validation.code, validation.message, validation.status);
  }

  const exportLimit = await enforceExportRateLimit(validation.email, validation.rows.length);
  if (exportLimit.unavailable) {
    return errorResponse("export_rate_limit_unavailable", "Export rate limiting is not configured on the server.", 503);
  }

  if (!exportLimit.allowed) {
    return rateLimitError("Export limit reached for this email. Try again later.");
  }

  try {
    const xlsx = generateReceiptsXlsx(validation.rows);
    const filename = receiptXlsxFilename();

    return new Response(xlsx, {
      headers: {
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  } catch {
    return errorResponse("xlsx_generation_failed", "Could not generate the XLSX export. Try CSV instead.", 500);
  }
}

function validateExportRequest(payload: ExportRequest):
  | { ok: true; email: string; rows: ExportReceiptRow[] }
  | { ok: false; code: string; message: string; status: number } {
  if (typeof payload.email !== "string" || !isValidEmail(payload.email)) {
    return { ok: false, code: "invalid_email", message: "Enter a valid email before exporting.", status: 400 };
  }

  if (!Array.isArray(payload.rows) || payload.rows.length === 0) {
    return { ok: false, code: "empty_rows", message: "Add at least one receipt row before exporting.", status: 400 };
  }

  if (!payload.rows.every(isExportReceiptRow)) {
    return { ok: false, code: "invalid_rows", message: "Receipt rows are missing required export fields.", status: 400 };
  }

  return { ok: true, email: payload.email.trim().toLowerCase(), rows: payload.rows };
}

function isExportReceiptRow(row: unknown): row is ExportReceiptRow {
  if (!row || typeof row !== "object") return false;

  const candidate = row as Record<string, unknown>;
  return (
    typeof candidate.date === "string" &&
    typeof candidate.merchant === "string" &&
    typeof candidate.category === "string" &&
    isNullableNumber(candidate.total) &&
    isNullableNumber(candidate.tax) &&
    typeof candidate.currency === "string" &&
    typeof candidate.notes === "string" &&
    typeof candidate.sourceFilename === "string"
  );
}

function isNullableNumber(value: unknown) {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function errorResponse(code: string, message: string, status: number) {
  return Response.json({ error: { code, message } }, { status });
}

async function enforceExportRateLimit(email: string, cost: number) {
  try {
    return { ...(await enforceRateLimit({ key: email, scope: "email", action: "export", cost })), unavailable: false };
  } catch {
    return {
      allowed: false,
      limit: 0,
      remaining: 0,
      resetAt: new Date().toISOString(),
      unavailable: true,
    };
  }
}
