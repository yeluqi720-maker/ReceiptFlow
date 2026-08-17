# ReceiptFlow Environment Setup

## 1. Local Development

Install dependencies:

```bash
pnpm install
```

Run local dev server:

```bash
pnpm dev
```

Build:

```bash
pnpm build
```

## 2. `.env.local` Template

Create `.env.local` locally. Do not commit it.

```text
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000

OPENAI_API_KEY=
OPENAI_RECEIPT_MODEL=configure-a-vision-capable-model-before-production
OCR_PROVIDER=mock
OPENAI_BASE_URL=
OPENAI_OCR_API=

NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STORAGE_BUCKET=receiptflow-temp

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://127.0.0.1:3000/api/google/oauth/callback

EXPORT_SESSION_SECRET=
TEMP_FILE_RETENTION_HOURS=24
CLEANUP_SECRET=
CRON_SECRET=
```

Optional:

```text
POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
VERCEL_BLOB_READ_WRITE_TOKEN=
```

OpenAI-compatible relay notes:
- Leave `OPENAI_BASE_URL` blank for the official OpenAI API.
- Set `OPENAI_BASE_URL` to the relay root URL when using a production relay, for example a URL ending in `/v1`. Do not include `/responses` or `/chat/completions`; the server normalizes those suffixes if they are accidentally included.
- Set `OPENAI_OCR_API=chat` only when the relay does not support the Responses API. Otherwise the provider tries Responses first and falls back to Chat Completions for OpenAI-compatible errors.
- `OPENAI_RECEIPT_MODEL` must be a vision-capable model supported by the selected API or relay.

## 3. Vercel Variables

Set the same production variables in Vercel.

Production values:
- `NEXT_PUBLIC_SITE_URL` should be the production domain.
- `GOOGLE_REDIRECT_URI` should use the production callback URL.

## 4. Secret Rules

Never expose in client components:
- `OPENAI_API_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GOOGLE_CLIENT_SECRET`
- storage write tokens

Use server route handlers for secret-backed operations.

## 5. Google OAuth Setup

Configure:
- Authorized JavaScript origin: production site URL.
- Authorized redirect URI: `/api/google/oauth/callback`.
- OAuth consent screen copy should match `PRIVACY_SECURITY_SPEC.md`.
- `EXPORT_SESSION_SECRET` should be a long random string used to sign OAuth state.

V1 recommended scopes:
- Prefer `https://www.googleapis.com/auth/spreadsheets`.
- Add Drive scope only if the implementation needs behavior unavailable through the Sheets API.

User-only console actions:
- Create or select a Google Cloud project.
- Configure the OAuth consent screen.
- Create an OAuth web client.
- Add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI` to local and production server environments.

## 6. Supabase Setup

Required:
- Create tables from `DATA_MODEL.md` by applying SQL files in `supabase/migrations/`.
- Keep service-role key server-only.
- Do not expose table reads publicly.
- Create a private storage bucket named by `SUPABASE_STORAGE_BUCKET` if using Supabase Storage.
- Do not enable public bucket access for receipt uploads.

Local helper:
- `lib/supabase/server.ts` reads `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`, plus `SUPABASE_SERVICE_ROLE_KEY`, only from server-side code.
- Missing Supabase env variables throw a server-side configuration error instead of falling back to unsafe client access.

Dependency note:
- On 2026-07-28, `pnpm.cmd add @supabase/supabase-js` was attempted locally and blocked by npm registry `ECONNRESET`.
- Until registry access is healthy, server routes can use the server-only REST helper without exposing the service-role key to the browser.

## 7. Production Readiness Gate

Do not enable public OCR traffic until:
- `OPENAI_API_KEY` is configured.
- `OPENAI_RECEIPT_MODEL` is configured to a vision-capable model.
- `OCR_PROVIDER=openai` is set intentionally for production OCR traffic.
- Supabase rate limiting is implemented.
- Temporary file cleanup is implemented.
- Privacy copy matches real retention behavior.

Current server behavior:
- In `NODE_ENV=production` or `VERCEL_ENV=production`, `/api/ocr/extract` returns `503 public_ocr_not_configured` unless Supabase, Supabase Storage, `CLEANUP_SECRET`, `OPENAI_API_KEY`, `OPENAI_RECEIPT_MODEL`, and `OCR_PROVIDER=openai` are configured.
- Local development can continue to use `OCR_PROVIDER=mock` without Supabase.
- Missing or temporarily unreachable Supabase can skip rate limiting only outside public production so local mock OCR/export QA can keep running.
- Missing or unreachable Supabase must not fail-open for public OCR or public rate limiting.

Cleanup setup:
- Set `CLEANUP_SECRET` to a long random string.
- Invoke `/api/cleanup/temp` from a scheduled job with `Authorization: Bearer <CLEANUP_SECRET>`.
- Vercel Cron can also use `CRON_SECRET`; set `CRON_SECRET` to the same value as `CLEANUP_SECRET` unless you intentionally want a separate cron-only secret.
- `vercel.json` schedules `/api/cleanup/temp` once per day at 05:00 UTC. The route still refuses public calls without a valid bearer secret.
- Keep `TEMP_FILE_RETENTION_HOURS=24` unless the privacy copy and retention policy are updated together.

## 8. Live Verification Commands

After real credentials are configured, run:

```bash
pnpm.cmd qa:supabase-live
pnpm.cmd qa:google-oauth-config
```

For OpenAI OCR sample verification, place at least 30 private receipt samples under `qa/receipt-samples/` or set `RECEIPTFLOW_RECEIPT_SAMPLES_DIR`, then run:

```bash
pnpm.cmd qa:openai-ocr-samples
```

For a quick relay smoke test before building a private 30-receipt set, use a temporary public receipt image in an ignored folder such as `qa/temp-public-samples/` and submit it to `/api/ocr/extract` with `OCR_PROVIDER=openai`, `OPENAI_API_KEY`, `OPENAI_RECEIPT_MODEL`, and optional `OPENAI_BASE_URL` configured. Do not commit temporary receipt images.

For production OCR gate verification against a production-mode local server:

```bash
RECEIPTFLOW_BASE_URL=http://127.0.0.1:3003 pnpm.cmd qa:production-ocr-gate
```

Additional local readiness checks:

```bash
pnpm.cmd qa:production-readiness
pnpm.cmd qa:upload-validation
pnpm.cmd qa:export-files
```

`qa:production-readiness` intentionally fails until all production secrets are present in the active environment. It prints only variable names, never secret values.
