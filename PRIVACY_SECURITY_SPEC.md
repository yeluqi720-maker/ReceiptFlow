# ReceiptFlow Privacy And Security Spec

## 1. Privacy Position

ReceiptFlow should feel safe for users uploading financial documents.

Core promises:
- No account required.
- Files are used only to create the spreadsheet.
- Receipt files are temporary.
- User can review before export.

## 2. Data Handling Rules

Do not store long-term:
- receipt images
- receipt PDFs
- raw receipt OCR text
- extracted merchant/total history tied to a user

Can store:
- email
- export format
- receipt count
- OCR job metadata
- export success/failure metadata
- short-lived reviewed export payload for Google Sheets OAuth

## 3. Retention

Temporary uploaded files:
- delete within 24 hours
- prefer immediate deletion after OCR/export when practical

Export sessions:
- expire within 30 minutes
- delete within 24 hours

Lead/export metadata:
- retain for product validation and follow-up

OCR metadata:
- retain for operational quality and cost tracking

## 4. Logging Rules

Do not log:
- raw file contents
- raw OCR text
- full receipt images
- full exported rows
- sensitive tokens

Allowed logs:
- job id
- status
- provider
- duration
- warning count
- error code

## 5. Third-Party Services

OpenAI:
- Used for OCR extraction.
- Send only files needed for extraction.
- Do not use receipt files for training unless provider policy explicitly guarantees API data isolation.

Google:
- Used only for Google Sheets export.
- OAuth starts only after user requests Google Sheets export.
- Google access tokens remain server-side and are not persisted beyond the export flow unless a future saved-sync feature is explicitly added.

Supabase:
- Stores lead and operational metadata.
- Service role key is server-only.
- Temporary receipt uploads must stay in a private storage bucket and must not use public URLs by default.

## 6. Trust Copy

Near upload:
- `No account required.`
- `Your files are used only to create your spreadsheet.`
- `Receipt files are automatically deleted after processing.`

Near Google OAuth:
- `ReceiptFlow only uses Google access to create your spreadsheet export.`

Near email gate:
- `Enter email to unlock export. No ReceiptFlow account is created.`

## 7. Security Checklist

- Secrets are only used server-side.
- File type and size are validated.
- OCR route is rate-limited before public launch.
- Public production OCR is blocked when Supabase, Supabase Storage, cleanup secret, OpenAI key/model, or `OCR_PROVIDER=openai` is missing.
- Uploaded files are private.
- Temporary files are deleted.
- Google access tokens are server-only.
- Export sessions expire automatically.
- No public database reads.
- Analytics excludes receipt content.

## 8. Production OCR Gate

`/api/ocr/extract` is allowed to use mock OCR only in local development. In `NODE_ENV=production` or `VERCEL_ENV=production`, the route must fail closed until:
- Supabase server env is configured.
- Supabase Storage bucket env is configured.
- Supabase-backed rate limiting is available.
- `CLEANUP_SECRET` is configured for scheduled cleanup.
- Vercel Cron may authenticate with `CRON_SECRET`; keep it equal to `CLEANUP_SECRET` unless rotating a cron-only secret.
- `OPENAI_API_KEY` and a real `OPENAI_RECEIPT_MODEL` are configured.
- `OCR_PROVIDER=openai` is explicitly set.

The gate returns a safe `public_ocr_not_configured` error without exposing which secret is missing.
