import { getGoogleOAuthConfig, getPendingGoogleExportSession } from "@/lib/export/google-sheets";
import { isValidEmail } from "@/lib/validation/email";

export const runtime = "nodejs";

type GoogleSheetsExportRequest = {
  email?: unknown;
  exportSessionId?: unknown;
};

export async function POST(request: Request) {
  let payload: GoogleSheetsExportRequest;

  try {
    payload = (await request.json()) as GoogleSheetsExportRequest;
  } catch {
    return errorResponse("invalid_email", "Google Sheets export request must be valid JSON.", 400);
  }

  if (typeof payload.email !== "string" || !isValidEmail(payload.email)) {
    return errorResponse("invalid_email", "Enter a valid email before exporting.", 400);
  }

  if (typeof payload.exportSessionId !== "string" || payload.exportSessionId.trim().length === 0) {
    return errorResponse("missing_export_session", "Missing export session.", 400);
  }

  try {
    getGoogleOAuthConfig();
    const session = await getPendingGoogleExportSession(payload.exportSessionId, payload.email);
    if (!session) {
      return errorResponse("export_session_expired", "Export session is missing or expired.", 400);
    }

    return errorResponse("google_auth_required", "Google authorization is required before creating the sheet.", 401);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Google OAuth is not configured")) {
      return errorResponse("google_sheets_failed", "Google OAuth is not configured on the server.", 503);
    }

    return errorResponse("google_sheets_failed", "Could not prepare Google Sheets export. Try CSV or Excel instead.", 500);
  }
}

function errorResponse(code: string, message: string, status: number) {
  return Response.json({ error: { code, message } }, { status });
}
