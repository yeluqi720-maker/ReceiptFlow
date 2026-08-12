import { buildGoogleOAuthUrl, getGoogleOAuthConfig, getPendingGoogleExportSession } from "@/lib/export/google-sheets";
import { isValidEmail } from "@/lib/validation/email";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const exportSessionId = url.searchParams.get("exportSessionId");
  const email = url.searchParams.get("email");

  if (!exportSessionId) {
    return errorResponse("missing_export_session", "Missing export session.", 400);
  }

  if (!email || !isValidEmail(email)) {
    return errorResponse("missing_email", "Missing valid email.", 400);
  }

  try {
    getGoogleOAuthConfig();
    const session = await getPendingGoogleExportSession(exportSessionId, email);
    if (!session) {
      return errorResponse("missing_export_session", "Export session is missing or expired.", 400);
    }

    return Response.redirect(buildGoogleOAuthUrl(exportSessionId, email), 302);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Google OAuth is not configured")) {
      return errorResponse("google_oauth_not_configured", "Google OAuth is not configured on the server.", 503);
    }

    if (message.includes("Supabase server environment is not configured")) {
      return errorResponse("missing_export_session", "Supabase is not configured, so export sessions cannot be verified.", 503);
    }

    return errorResponse("missing_export_session", "Export session could not be verified.", 500);
  }
}

function errorResponse(code: string, message: string, status: number) {
  return Response.json({ error: { code, message } }, { status });
}
