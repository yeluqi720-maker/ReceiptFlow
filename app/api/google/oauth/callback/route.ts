import {
  createGoogleSheetFromOAuth,
  exchangeGoogleOAuthCode,
  getGoogleOAuthConfig,
  getPendingGoogleExportSessionById,
  verifyGoogleOAuthState,
} from "@/lib/export/google-sheets";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const denied = url.searchParams.get("error");

  if (denied) {
    return redirectWithError("google_oauth_denied");
  }

  try {
    getGoogleOAuthConfig();
  } catch {
    return redirectWithError("google_oauth_not_configured");
  }

  if (!state) {
    return redirectWithError("invalid_oauth_state");
  }

  const parsedState = verifyGoogleOAuthState(state);
  if (!parsedState) {
    return redirectWithError("invalid_oauth_state");
  }

  try {
    const session = await getPendingGoogleExportSessionById(parsedState.exportSessionId);
    if (!session) {
      return redirectWithError("export_session_expired");
    }
  } catch {
    return redirectWithError("export_session_expired");
  }

  if (!code) {
    return redirectWithError("token_exchange_failed");
  }

  try {
    const tokens = await exchangeGoogleOAuthCode(code);
    const sheet = await createGoogleSheetFromOAuth(parsedState.exportSessionId, tokens);
    return redirectWithSuccess(sheet.spreadsheetUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    return redirectWithError(message.includes("token exchange") ? "token_exchange_failed" : "google_sheets_failed");
  }
}

function redirectWithSuccess(spreadsheetUrl: string) {
  const target = siteUrl();
  target.searchParams.set("exportStatus", "success");
  target.searchParams.set("spreadsheetUrl", spreadsheetUrl);
  return Response.redirect(target, 302);
}

function redirectWithError(error: string) {
  const target = siteUrl();
  target.searchParams.set("exportStatus", "failed");
  target.searchParams.set("exportError", error);
  return Response.redirect(target, 302);
}

function siteUrl() {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000");
}
