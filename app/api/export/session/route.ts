import { supabaseRestRequest } from "@/lib/supabase/server";
import { enforceRateLimit, rateLimitError } from "@/lib/rate-limit/limits";
import { isValidEmail } from "@/lib/validation/email";
import type { ExportReceiptRow } from "@/types/receipt";

export const runtime = "nodejs";

type ExportSessionRequest = {
  email?: unknown;
  leadId?: unknown;
  sessionId?: unknown;
  exportFormat?: unknown;
  rows?: unknown;
};

type ExportSessionInsertResponse = {
  id: string;
  expires_at: string;
}[];

export async function POST(request: Request) {
  let payload: ExportSessionRequest;

  try {
    payload = (await request.json()) as ExportSessionRequest;
  } catch {
    return errorResponse("invalid_rows", "Export session request must be valid JSON.", 400);
  }

  const validation = validateExportSessionRequest(payload);
  if (!validation.ok) {
    return errorResponse(validation.code, validation.message, validation.status);
  }

  const exportLimit = await enforceRateLimit({ key: validation.email, scope: "email", action: "export", cost: validation.rows.length });
  if (!exportLimit.allowed) {
    return rateLimitError("Export limit reached for this email. Try again later.");
  }

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  try {
    const rows = await supabaseRestRequest<ExportSessionInsertResponse>("export_sessions?select=id,expires_at", {
      method: "POST",
      headers: {
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        email: validation.email,
        lead_id: validation.leadId,
        session_id: validation.sessionId,
        export_format: "google_sheets",
        payload: validation.rows,
        expires_at: expiresAt,
      }),
    });

    const exportSession = rows?.[0];
    if (!exportSession) {
      return errorResponse("export_session_failed", "Export session was not created.", 500);
    }

    return Response.json({
      exportSessionId: exportSession.id,
      expiresAt: exportSession.expires_at,
    });
  } catch (error) {
    const isMissingEnv = error instanceof Error && error.message.includes("Supabase server environment is not configured");
    return errorResponse(
      "export_session_failed",
      isMissingEnv
        ? "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server."
        : "Could not create a secure Google Sheets export session. Try CSV or Excel instead.",
      isMissingEnv ? 503 : 500,
    );
  }
}

function validateExportSessionRequest(payload: ExportSessionRequest):
  | {
      ok: true;
      email: string;
      leadId?: string;
      sessionId?: string;
      rows: ExportReceiptRow[];
    }
  | { ok: false; code: string; message: string; status: number } {
  if (typeof payload.email !== "string" || !isValidEmail(payload.email)) {
    return { ok: false, code: "invalid_email", message: "Enter a valid email before exporting.", status: 400 };
  }

  if (payload.exportFormat !== "google_sheets") {
    return { ok: false, code: "invalid_rows", message: "Export sessions are only used for Google Sheets.", status: 400 };
  }

  if (!Array.isArray(payload.rows) || payload.rows.length === 0) {
    return { ok: false, code: "empty_rows", message: "Add at least one receipt row before exporting.", status: 400 };
  }

  if (!payload.rows.every(isExportReceiptRow)) {
    return { ok: false, code: "invalid_rows", message: "Receipt rows are missing required export fields.", status: 400 };
  }

  return {
    ok: true,
    email: payload.email.trim().toLowerCase(),
    leadId: optionalString(payload.leadId),
    sessionId: optionalString(payload.sessionId),
    rows: payload.rows,
  };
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

function optionalString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function errorResponse(code: string, message: string, status: number) {
  return Response.json({ error: { code, message } }, { status });
}
