# ReceiptFlow Technical Spec

## 1. Current Stack

- Framework: Next.js App Router
- Language: TypeScript
- UI: React + Tailwind CSS
- Icons: `lucide-react`
- Package manager: pnpm
- Deployment target: Vercel

Current implemented surface:
- Single-page interactive V1 prototype in `app/page.tsx`.
- Global visual tokens and paper-grid background in `app/globals.css`.
- Selected visual direction: Tax Desk / Demo 2.

CTO status:
- Current `/` route is a prototype surface.
- Production SEO routes should be added later without removing the prototype until replacement is verified.
- Current UI is intentionally local-state only; it is not yet a real OCR/export implementation.

## 2. Architecture Principles

- Keep V1 no-login.
- Keep receipt files temporary.
- Keep OCR, export, email capture, and Google Sheets logic server-side.
- Keep UI components free of provider-specific OCR implementation.
- Use explicit API contracts before adding backend behavior.
- Prefer small server route handlers over broad abstractions until feature boundaries are proven.
- Do not let browser clients hold OpenAI, Supabase service-role, storage write, or Google access tokens.
- Use typed shared contracts for receipt rows and export rows before wiring API calls.

## 3. Recommended Directory Structure

```text
app/
  page.tsx
  globals.css
  api/
    ocr/extract/route.ts
    leads/route.ts
    export/csv/route.ts
    export/xlsx/route.ts
    export/session/route.ts
    export/google-sheets/route.ts
    google/oauth/start/route.ts
    google/oauth/callback/route.ts
components/
  receipt-flow/
    UploadPanel.tsx
    ReceiptReviewTable.tsx
    ReceiptPreview.tsx
    ExportBar.tsx
    EmailGateModal.tsx
    TrustStrip.tsx
lib/
  ocr/
    types.ts
    provider.ts
    openai-provider.ts
    mock-provider.ts
    normalize.ts
  export/
    csv.ts
    xlsx.ts
    google-sheets.ts
  storage/
    temp-files.ts
  rate-limit/
    limits.ts
  supabase/
    client.ts
    server.ts
  validation/
    files.ts
    email.ts
    receipt-row.ts
types/
  receipt.ts
docs/
  optional future docs if project docs move out of root
```

## 4. Runtime Boundaries

Client-side:
- Upload UI.
- Local selected file list.
- Review table editing.
- Export format selection.
- Email gate modal.
- Non-sensitive display state.

Server-side:
- OCR calls.
- File parsing and PDF page handling.
- CSV/XLSX generation.
- Google OAuth.
- Google Sheets API calls.
- Supabase writes.
- Rate limiting.
- Temporary file cleanup.

Do not expose:
- `OPENAI_API_KEY`
- Supabase service-role key
- Google OAuth client secret
- storage write credentials

## 5. Environment Variables

Required later:

```text
OPENAI_API_KEY=
OPENAI_RECEIPT_MODEL=configure-a-vision-capable-model-before-production
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=receiptflow-temp
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=
EXPORT_SESSION_SECRET=
TEMP_FILE_RETENTION_HOURS=24
NEXT_PUBLIC_SITE_URL=
```

Optional:

```text
POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
VERCEL_BLOB_READ_WRITE_TOKEN=
```

## 6. OCR Provider Contract

OCR must be accessed through a provider interface:

```ts
export type ReceiptExtractionProvider = {
  extractReceipt(input: ReceiptFileInput): Promise<ReceiptExtractionResult>
}
```

Provider implementations:
- `mock-provider.ts`: deterministic local development data.
- `openai-provider.ts`: production V1 provider.
- Future: `google-document-ai-provider.ts`.

UI must never call OpenAI directly.

## 7. Receipt Row Model

UI row:

```ts
export type ReceiptRow = {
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
  confidence?: Record<string, number>
  warnings: string[]
}
```

Server extraction result must use numeric totals internally. UI components can format display values, but API and export payloads should not include `$` in numeric fields.

Current prototype note:
- `app/page.tsx` currently uses display strings such as `$142.88` and title-case statuses. Phase 1 should move these to a shared type and Phase 5 should migrate production rows to the canonical model above.

## 8. File Handling

V1 accepted formats:
- `.jpg`
- `.jpeg`
- `.png`
- `.webp`
- `.pdf`

Limits:
- 10 files per batch.
- 10 MB per file.
- 20 receipt pages per email/month during validation.

Validation happens before OCR.

PDF handling:
- Count each page as one receipt candidate.
- Reject PDFs that exceed page limit.
- Convert pages to images server-side before OCR if OCR provider requires image input.

## 9. Storage Strategy

V1 options:
- Preferred: Supabase Storage for temporary files and Supabase Postgres for metadata.
- Alternative: Vercel Blob for temporary files.

CTO decision:
- Use Supabase as the default persistence boundary for V1 because the project already needs Supabase tables for leads, OCR jobs, export events, export sessions, and rate limits.

Retention:
- Delete temporary receipt files within 24 hours.
- If practical, delete immediately after OCR and export generation.
- Store lead/export metadata, not receipt history.

## 10. Export Strategy

CSV:
- Server route can return `text/csv`.
- UTF-8.
- Stable column order.

XLSX:
- Use SheetJS or equivalent server-side workbook generation.
- One sheet named `Receipts`.

Google Sheets:
- Use Google OAuth only at export time.
- Create a new spreadsheet in the user's Google Drive.
- Offer CSV/XLSX fallback on OAuth or API failure.
- Store reviewed rows in a short-lived `export_sessions` record before OAuth; do not pass full receipt rows through URL query strings.

## 11. Database Strategy

Use Supabase Postgres.

V1 tables:
- `leads`
- `ocr_jobs`
- `export_events`
- `export_sessions`
- `rate_limits`

No `users` table in V1.

Use server-side inserts for lead and operational events.

## 12. Rate Limiting

Add before public launch:
- IP-based upload/OCR limit.
- Email-based monthly receipt limit.
- Max files per batch.
- Max bytes per request.

Recommended first implementation:
- In-memory limit for local development.
- Supabase-backed limit before deploy.
- Public launch is blocked until Supabase-backed rate limiting is active.

## 13. Analytics

Track:
- `landing_view`
- `upload_started`
- `upload_completed`
- `ocr_started`
- `ocr_completed`
- `ocr_failed`
- `review_edited`
- `email_submitted`
- `export_started`
- `export_completed`
- `export_failed`

Do not send receipt contents to analytics.

## 14. Build And Verification

Local:

```bash
pnpm install
pnpm dev
pnpm build
```

Current pnpm note:
- `pnpm-workspace.yaml` allows `sharp` build scripts.
- Keep this file unless dependency policy changes.

Before handoff:
- Run `pnpm build`.
- Run Playwright or scripted QA for core interactions.
- Update `design-qa.md` when visual targets change.

## 15. Known Current Gaps

- `app/page.tsx` is still a single large component.
- Upload only creates local demo rows; no real OCR yet.
- Export format selection is UI-only.
- Email modal is local-only; no Supabase lead insert yet.
- No API routes exist yet.
- No real file storage or cleanup exists yet.
