import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { EXPORT_COLUMNS } from "@/lib/export/csv";
import { supabaseRestRequest } from "@/lib/supabase/server";
import { isValidEmail } from "@/lib/validation/email";
import type { ExportReceiptRow } from "@/types/receipt";

export const googleSheetsScope = "https://www.googleapis.com/auth/spreadsheets";

type GoogleOAuthConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  stateSecret: string;
};

export type GoogleOAuthState = {
  exportSessionId: string;
  nonce: string;
  issuedAt: number;
};

export type GoogleTokenResponse = {
  access_token: string;
  expires_in?: number;
  refresh_token?: string;
  scope?: string;
  token_type?: string;
};

export type GoogleSheetsExportResult = {
  spreadsheetId: string;
  spreadsheetUrl: string;
};

type ExportSessionRecord = {
  id: string;
  email: string;
  status: "pending" | "completed" | "expired" | "failed";
  expires_at: string;
  payload?: unknown;
};

type SpreadsheetCreateResponse = {
  spreadsheetId: string;
  spreadsheetUrl: string;
  sheets?: {
    properties?: {
      sheetId?: number;
    };
  }[];
};

export function getGoogleOAuthConfig(): GoogleOAuthConfig {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  const stateSecret = process.env.EXPORT_SESSION_SECRET;

  if (!clientId || !clientSecret || !redirectUri || !stateSecret) {
    throw new Error("Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI, and EXPORT_SESSION_SECRET.");
  }

  return {
    clientId,
    clientSecret,
    redirectUri,
    stateSecret,
  };
}

export function buildGoogleOAuthUrl(exportSessionId: string, email: string) {
  const config = getGoogleOAuthConfig();
  const state = signGoogleOAuthState(
    {
      exportSessionId,
      nonce: randomBytes(16).toString("hex"),
      issuedAt: Date.now(),
    },
    config.stateSecret,
  );
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");

  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", googleSheetsScope);
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("state", state);

  return url;
}

export function signGoogleOAuthState(state: GoogleOAuthState, secret = getGoogleOAuthConfig().stateSecret) {
  const payload = base64UrlEncode(JSON.stringify(state));
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");

  return `${payload}.${signature}`;
}

export function verifyGoogleOAuthState(state: string, secret = getGoogleOAuthConfig().stateSecret) {
  const [payload, signature] = state.split(".");
  if (!payload || !signature) return null;

  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as GoogleOAuthState;
    const isFresh = Date.now() - parsed.issuedAt <= 30 * 60 * 1000;

    if (!parsed.exportSessionId || !isFresh) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function getPendingGoogleExportSessionById(exportSessionId: string) {
  const query = new URLSearchParams({
    id: `eq.${exportSessionId}`,
    export_format: "eq.google_sheets",
    select: "id,email,status,expires_at",
  });
  const rows = await supabaseRestRequest<ExportSessionRecord[]>(`export_sessions?${query.toString()}`);
  const session = rows[0];

  if (!session || session.status !== "pending") {
    return null;
  }

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    return null;
  }

  return session;
}

export async function getPendingGoogleExportSession(exportSessionId: string, email: string) {
  const query = new URLSearchParams({
    id: `eq.${exportSessionId}`,
    email: `eq.${email}`,
    export_format: "eq.google_sheets",
    select: "id,email,status,expires_at",
  });
  const rows = await supabaseRestRequest<ExportSessionRecord[]>(`export_sessions?${query.toString()}`);
  const session = rows[0];

  if (!session || session.status !== "pending") {
    return null;
  }

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    return null;
  }

  return session;
}

export async function exchangeGoogleOAuthCode(code: string) {
  const config = getGoogleOAuthConfig();
  const body = new URLSearchParams({
    code,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    redirect_uri: config.redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!response.ok) {
    throw new Error("Google OAuth token exchange failed.");
  }

  return (await response.json()) as GoogleTokenResponse;
}

export async function createGoogleSheetFromOAuth(exportSessionId: string, tokens: GoogleTokenResponse): Promise<GoogleSheetsExportResult> {
  const session = await getGoogleExportSessionForWrite(exportSessionId);
  if (!session || session.status !== "pending" || new Date(session.expires_at).getTime() <= Date.now()) {
    throw new Error("export_session_expired");
  }

  if (!Array.isArray(session.payload) || !session.payload.every(isExportReceiptRow)) {
    throw new Error("google_sheets_failed");
  }

  const rows = session.payload;
  const spreadsheet = await createSpreadsheet(tokens.access_token);
  await writeReceiptRows(tokens.access_token, spreadsheet.spreadsheetId, rows);
  await formatHeader(tokens.access_token, spreadsheet.spreadsheetId, spreadsheet.sheets?.[0]?.properties?.sheetId ?? 0);
  await markExportSessionCompleted(exportSessionId);

  return {
    spreadsheetId: spreadsheet.spreadsheetId,
    spreadsheetUrl: spreadsheet.spreadsheetUrl,
  };
}

function base64UrlEncode(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

async function getGoogleExportSessionForWrite(exportSessionId: string) {
  const query = new URLSearchParams({
    id: `eq.${exportSessionId}`,
    export_format: "eq.google_sheets",
    select: "id,email,status,expires_at,payload",
  });
  const rows = await supabaseRestRequest<ExportSessionRecord[]>(`export_sessions?${query.toString()}`);
  return rows[0] ?? null;
}

async function createSpreadsheet(accessToken: string) {
  const title = `ReceiptFlow Receipts ${new Date().toISOString().slice(0, 10)}`;
  const response = await googleSheetsFetch<SpreadsheetCreateResponse>(
    "https://sheets.googleapis.com/v4/spreadsheets",
    accessToken,
    {
      method: "POST",
      body: JSON.stringify({
        properties: {
          title,
        },
        sheets: [
          {
            properties: {
              title: "Receipts",
              gridProperties: {
                frozenRowCount: 1,
              },
            },
          },
        ],
      }),
    },
  );

  if (!response.spreadsheetId || !response.spreadsheetUrl) {
    throw new Error("google_sheets_failed");
  }

  return response;
}

async function writeReceiptRows(accessToken: string, spreadsheetId: string, rows: ExportReceiptRow[]) {
  const values = [
    [...EXPORT_COLUMNS],
    ...rows.map((row) => [
      row.date,
      row.merchant,
      row.category,
      row.total ?? "",
      row.tax ?? "",
      row.currency || "USD",
      row.notes,
      row.sourceFilename,
    ]),
  ];
  const range = encodeURIComponent("Receipts!A1");

  await googleSheetsFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: "PUT",
      body: JSON.stringify({ values }),
    },
  );
}

async function formatHeader(accessToken: string, spreadsheetId: string, sheetId: number) {
  await googleSheetsFetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, accessToken, {
    method: "POST",
    body: JSON.stringify({
      requests: [
        {
          repeatCell: {
            range: {
              sheetId,
              startRowIndex: 0,
              endRowIndex: 1,
            },
            cell: {
              userEnteredFormat: {
                textFormat: {
                  bold: true,
                },
              },
            },
            fields: "userEnteredFormat.textFormat.bold",
          },
        },
      ],
    }),
  });
}

async function markExportSessionCompleted(exportSessionId: string) {
  await supabaseRestRequest<null>(`export_sessions?id=eq.${exportSessionId}`, {
    method: "PATCH",
    body: JSON.stringify({
      status: "completed",
      completed_at: new Date().toISOString(),
    }),
  });
}

async function googleSheetsFetch<TResponse = unknown>(url: string, accessToken: string, options: RequestInit) {
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${accessToken}`);
  headers.set("Content-Type", "application/json");

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error("google_sheets_failed");
  }

  return (await response.json()) as TResponse;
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
