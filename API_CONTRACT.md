# ReceiptFlow API Contract

## 1. General Rules

- All API routes are server-side Next.js route handlers.
- All responses use JSON unless returning a file.
- Receipt file contents must not be returned in API responses.
- Errors should be plain and user-actionable.
- Client requests may pass reviewed rows, but provider secrets and Google access tokens must remain server-side.
- Export and OAuth routes must validate a prior email gate or export session.

Common error shape:

```ts
type ApiError = {
  error: {
    code: string
    message: string
    details?: unknown
  }
}
```

## 2. `POST /api/ocr/extract`

Purpose:
- Validate and process uploaded files through OCR.

Request:
- `multipart/form-data`
- `files`: one or more receipt files
- `sessionId`: optional client-generated session id

Response:

```ts
type OcrExtractResponse = {
  sessionId: string
  rows: ReceiptRow[]
  jobs: {
    id: string
    sourceFilename: string
    status: "ready" | "needs_review" | "failed"
    warnings: string[]
  }[]
}
```

Errors:
- `unsupported_file_type`
- `file_too_large`
- `too_many_files`
- `too_many_pages`
- `ocr_provider_error`
- `rate_limited`
- `public_ocr_not_configured`

Notes:
- For V1 mock phase, this route can return deterministic mock data.
- For real OCR phase, this route must call provider abstraction.
- In public production, this route must fail closed with `public_ocr_not_configured` until Supabase, Supabase-backed rate limiting, cleanup, and OpenAI OCR configuration are complete.

## 3. `POST /api/leads`

Purpose:
- Capture email before export.

Request:

```ts
type LeadRequest = {
  email: string
  exportFormat: "csv" | "xlsx" | "google_sheets"
  receiptCount: number
  sessionId?: string
  utm?: {
    source?: string
    medium?: string
    campaign?: string
  }
  referrer?: string
}
```

Response:

```ts
type LeadResponse = {
  leadId: string
  exportUnlocked: true
}
```

Errors:
- `invalid_email`
- `too_many_receipts`
- `database_error`

## 4. `POST /api/export/csv`

Purpose:
- Generate CSV after email gate.

Request:

```ts
type CsvExportRequest = {
  email: string
  leadId?: string
  sessionId?: string
  rows: ExportReceiptRow[]
}
```

Response:
- `text/csv`
- Header: `Content-Disposition: attachment; filename="receiptflow-receipts-YYYY-MM-DD.csv"`

Errors:
- `invalid_email`
- `empty_rows`
- `invalid_rows`
- `export_rate_limit_unavailable`

Notes:
- In production-like runtime, export routes must not fail open when Supabase-backed export rate limiting is unavailable.

## 5. `POST /api/export/xlsx`

Purpose:
- Generate XLSX after email gate.

Request:

```ts
type XlsxExportRequest = {
  email: string
  leadId?: string
  sessionId?: string
  rows: ExportReceiptRow[]
}
```

Response:
- XLSX binary
- Header: `Content-Disposition: attachment; filename="receiptflow-receipts-YYYY-MM-DD.xlsx"`

Errors:
- `invalid_email`
- `empty_rows`
- `invalid_rows`
- `xlsx_generation_failed`
- `export_rate_limit_unavailable`

Notes:
- In production-like runtime, export routes must not fail open when Supabase-backed export rate limiting is unavailable.

## 6. `POST /api/export/session`

Purpose:
- Store a short-lived reviewed export payload before Google OAuth.

Request:

```ts
type ExportSessionRequest = {
  email: string
  leadId?: string
  exportFormat: "google_sheets"
  rows: ExportReceiptRow[]
}
```

Response:

```ts
type ExportSessionResponse = {
  exportSessionId: string
  expiresAt: string
}
```

Errors:
- `invalid_email`
- `empty_rows`
- `invalid_rows`
- `export_session_failed`

Notes:
- Store only reviewed row data required for export.
- Expire within 30 minutes.
- Do not use this as saved history.

## 7. `GET /api/google/oauth/start`

Purpose:
- Start Google OAuth for Google Sheets export.

Query:
- `exportSessionId`
- `email`

Response:
- Redirect to Google OAuth consent URL.

Errors:
- `missing_export_session`
- `missing_email`
- `google_oauth_not_configured`

## 8. `GET /api/google/oauth/callback`

Purpose:
- Receive Google OAuth callback.

Query:
- `code`
- `state`

Response:
- Redirect back to app with export status.

Errors:
- `google_oauth_denied`
- `invalid_oauth_state`
- `token_exchange_failed`
- `export_session_expired`
- `google_sheets_failed`

## 9. `POST /api/export/google-sheets`

Purpose:
- Create a new Google Sheet from a valid server-side export session.

Request:

```ts
type GoogleSheetsExportRequest = {
  email: string
  exportSessionId: string
}
```

Response:

```ts
type GoogleSheetsExportResponse = {
  spreadsheetId: string
  spreadsheetUrl: string
}
```

Errors:
- `invalid_email`
- `missing_export_session`
- `export_session_expired`
- `google_auth_required`
- `google_sheets_failed`

Notes:
- The client must not send or receive Google access tokens.

## 10. Shared Types

```ts
type ReceiptRow = {
  id: string
  sourceFilename: string
  merchant: string
  date: string
  category: string
  total: number | null
  tax: number | null
  currency: string
  notes: string
  status: "processing" | "ready" | "needs_review" | "failed"
  warnings: string[]
}

type ExportReceiptRow = {
  date: string
  merchant: string
  category: string
  total: number | null
  tax: number | null
  currency: string
  notes: string
  sourceFilename: string
}
```
