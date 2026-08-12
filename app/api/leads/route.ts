import { supabaseRestRequest } from "@/lib/supabase/server";
import { isValidEmail } from "@/lib/validation/email";

export const runtime = "nodejs";

type LeadRequest = {
  email?: unknown;
  exportFormat?: unknown;
  receiptCount?: unknown;
  sessionId?: unknown;
  utm?: unknown;
  referrer?: unknown;
};

type LeadInsertResponse = {
  id: string;
}[];

const exportFormats = new Set(["csv", "xlsx", "google_sheets"]);
const maxLeadReceiptCount = 20;

export async function POST(request: Request) {
  let payload: LeadRequest;

  try {
    payload = (await request.json()) as LeadRequest;
  } catch {
    return errorResponse("invalid_email", "Lead request must be valid JSON.", 400);
  }

  const validation = validateLeadRequest(payload);
  if (!validation.ok) {
    return errorResponse(validation.code, validation.message, validation.status);
  }

  try {
    const rows = await supabaseRestRequest<LeadInsertResponse>("leads?select=id", {
      method: "POST",
      headers: {
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        email: validation.email,
        export_format: validation.exportFormat,
        receipt_count: validation.receiptCount,
        session_id: validation.sessionId,
        utm_source: validation.utmSource,
        utm_medium: validation.utmMedium,
        utm_campaign: validation.utmCampaign,
        referrer: validation.referrer,
      }),
    });

    const leadId = rows?.[0]?.id;
    if (!leadId) {
      return errorResponse("database_error", "Lead was accepted, but the database did not return an id.", 500);
    }

    return Response.json({ leadId, exportUnlocked: true });
  } catch (error) {
    const isMissingEnv = error instanceof Error && error.message.includes("Supabase server environment is not configured");
    return errorResponse(
      "database_error",
      isMissingEnv
        ? "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server."
        : "Could not save the export email. Try again.",
      isMissingEnv ? 503 : 500,
    );
  }
}

function validateLeadRequest(payload: LeadRequest):
  | {
      ok: true;
      email: string;
      exportFormat: "csv" | "xlsx" | "google_sheets";
      receiptCount: number;
      sessionId?: string;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      referrer?: string;
    }
  | { ok: false; code: string; message: string; status: number } {
  if (typeof payload.email !== "string" || !isValidEmail(payload.email)) {
    return { ok: false, code: "invalid_email", message: "Enter a valid email before exporting.", status: 400 };
  }

  if (typeof payload.exportFormat !== "string" || !exportFormats.has(payload.exportFormat)) {
    return { ok: false, code: "invalid_email", message: "Choose a valid export format.", status: 400 };
  }

  const receiptCount = payload.receiptCount;
  if (typeof receiptCount !== "number" || !Number.isInteger(receiptCount) || receiptCount < 0) {
    return { ok: false, code: "too_many_receipts", message: "Receipt count must be a non-negative whole number.", status: 400 };
  }

  if (receiptCount > maxLeadReceiptCount) {
    return { ok: false, code: "too_many_receipts", message: "Export is limited to 20 receipts in this V1 flow.", status: 400 };
  }

  const utm = parseUtm(payload.utm);

  return {
    ok: true,
    email: payload.email.trim().toLowerCase(),
    exportFormat: payload.exportFormat as "csv" | "xlsx" | "google_sheets",
    receiptCount,
    sessionId: optionalString(payload.sessionId),
    utmSource: utm.source,
    utmMedium: utm.medium,
    utmCampaign: utm.campaign,
    referrer: optionalString(payload.referrer),
  };
}

function parseUtm(utm: unknown) {
  if (!utm || typeof utm !== "object") {
    return {};
  }

  const candidate = utm as Record<string, unknown>;
  return {
    source: optionalString(candidate.source),
    medium: optionalString(candidate.medium),
    campaign: optionalString(candidate.campaign),
  };
}

function optionalString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function errorResponse(code: string, message: string, status: number) {
  return Response.json({ error: { code, message } }, { status });
}
