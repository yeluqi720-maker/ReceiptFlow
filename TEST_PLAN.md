# ReceiptFlow Test Plan

## 1. Build Tests

Run before handoff:

```bash
pnpm build
```

Pass criteria:
- TypeScript passes.
- Next build completes.

## 2. UI Interaction Tests

Current scripted check:
- `qa/interaction-check.js`
- `qa/smoke-check.js`
- `qa/production-ocr-gate-check.js`
- `qa/supabase-live-check.js`
- `qa/google-oauth-config-check.js`
- `qa/openai-ocr-sample-check.js`
- `qa/production-readiness-check.js`
- `qa/upload-validation-check.js`
- `qa/export-file-check.js`

Run against a local dev server:

```bash
node qa/interaction-check.js
node qa/smoke-check.js
```

Dependency note:
- The script uses Playwright. If `playwright` is missing, install it with `pnpm.cmd add -D playwright`.
- If port `3000` is occupied, start ReceiptFlow on another port and set `RECEIPTFLOW_BASE_URL`, for example `RECEIPTFLOW_BASE_URL=http://127.0.0.1:3002`.

Required interactions:
- Upload button opens file picker.
- Sample data loads.
- Table cells are editable.
- Category select works.
- Export format changes.
- Email modal opens.
- Invalid email is rejected.
- Valid email unlocks export.
- Browser console `error` and uncaught `pageerror` events fail the scripted main-flow checks.

Smoke script coverage:
- Homepage loads.
- Sample path works.
- Review edit works.
- Email modal and invalid email handling work.
- Google Sheets fallback is visible when OAuth is not configured.
- CSV/XLSX API responses generate downloadable files.

Production gate coverage:
- `pnpm.cmd qa:production-ocr-gate` expects production-mode `/api/ocr/extract` to return `503 public_ocr_not_configured` when required public OCR env is missing.
- When public production OCR is fully configured, `pnpm.cmd qa:production-ocr-gate` accepts an OpenAI-backed response and reports `mode: "openai"` instead of requiring the fail-closed 503 response.
- `pnpm.cmd qa:supabase-live` verifies live `leads`, `export_sessions`, `rate_limits`, and Supabase Storage write readiness when real Supabase env is present.
- `pnpm.cmd qa:google-oauth-config` verifies local Google OAuth env shape before live export testing.
- `pnpm.cmd qa:openai-ocr-samples` runs the OpenAI OCR sample set only when `OPENAI_API_KEY`, `OPENAI_RECEIPT_MODEL`, and at least 30 samples are present.

## 3. Upload Validation Tests

Cases:
- valid JPG
- valid PNG
- valid WEBP
- valid PDF
- unsupported TXT
- file over 10 MB
- more than 10 files
- empty file

Expected:
- Invalid files are rejected before OCR.
- Error copy is clear.

## 4. OCR Tests

Mock provider:
- deterministic success
- needs review
- failed row

OpenAI provider:
- clear receipt image
- blurry receipt image
- invoice PDF page
- screenshot receipt
- no tax receipt
- cropped receipt

Measure:
- merchant accuracy
- date accuracy
- total accuracy
- tax accuracy
- category usefulness

## 5. Review Table Tests

Cases:
- edit merchant
- edit date
- edit total
- edit tax
- change category
- delete row
- batch category edit
- failed row manual edit

Expected:
- UI state updates.
- Missing-field warnings clear after valid edit.

## 6. Export Tests

CSV:
- downloads file
- correct headers
- correct column order
- opens in Excel/Google Sheets

XLSX:
- downloads file
- sheet named `Receipts`
- correct headers
- numeric totals

Google Sheets:
- OAuth starts after email gate
- export session is created before OAuth
- new sheet created
- rows written correctly
- fallback available on failure
- Google access token is not exposed to browser/client logs

## 7. Privacy Tests

Cases:
- no user account created
- no history route exists
- temporary file deletion runs
- export session expiry runs
- analytics does not include receipt content
- logs do not include raw OCR text

## 8. Responsive Tests

Viewports:
- 390 x 844
- 768 x 1024
- 1440 x 1024

Checks:
- no text overlap
- table scrolls horizontally on mobile
- export buttons remain usable
- modal fits mobile viewport

## 9. Launch Smoke Test

- Visit homepage.
- Upload sample receipt.
- Review table.
- Submit email.
- Export CSV.
- Export XLSX.
- Export Google Sheet.
- Confirm analytics events.
- Confirm no console errors.

Current verification status:
- 2026-08-12: `pnpm.cmd install` passes.
- 2026-08-12: `pnpm.cmd build` passes.
- `playwright` is installed as a dev dependency.
- `pnpm.cmd exec playwright install chromium` passes when using `PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright`.
- 2026-08-12: `pnpm.cmd qa:interaction` passes against local ReceiptFlow production server `RECEIPTFLOW_BASE_URL=http://127.0.0.1:3006`.
- 2026-08-12: `pnpm.cmd qa:capture` passes against local ReceiptFlow production server `RECEIPTFLOW_BASE_URL=http://127.0.0.1:3006`.
- 2026-08-12: `pnpm.cmd qa:production-ocr-gate` passes against local ReceiptFlow production server `RECEIPTFLOW_BASE_URL=http://127.0.0.1:3006`.
- 2026-08-12: `pnpm.cmd qa:smoke` is blocked because CSV/XLSX production-mode export routes return safe `export_rate_limit_unavailable` when Supabase-backed export rate limiting is unavailable.
- 2026-08-12: `pnpm.cmd qa:export-files` is blocked for the same current Supabase-backed export rate-limit availability issue.
- 2026-08-12: `pnpm.cmd qa:smoke`, `pnpm.cmd qa:export-files`, and `pnpm.cmd qa:upload-validation` pass against local ReceiptFlow dev server `RECEIPTFLOW_BASE_URL=http://127.0.0.1:3007`.
- 2026-08-12: `pnpm.cmd qa:supabase-live` failed with `fetch failed`; live Supabase verification was not reconfirmed this round.
- 2026-08-12: Vercel CLI is available and authenticated, but the codebase is not linked to a Vercel project.
- `pnpm.cmd qa:google-oauth-config` is blocked because live Google OAuth env is missing.
- `pnpm.cmd qa:openai-ocr-samples` is blocked because `OPENAI_RECEIPT_MODEL` and 30 private receipt samples are missing.
- `pnpm.cmd qa:upload-validation` verifies synthetic local validation cases through `/api/ocr/extract`; it does not replace real receipt-file upload validation.
- `pnpm.cmd qa:production-readiness` is expected to fail locally until Google, OpenAI, and Vercel production env are configured.
- 2026-08-12 launch push: Vercel project `receipt-flow` is linked and deployed to `https://receipt-flow-rho.vercel.app`.
- 2026-08-12 launch push: `pnpm.cmd qa:supabase-live` passes against the restored live Supabase project.
- 2026-08-12 launch push: `pnpm.cmd qa:smoke`, `pnpm.cmd qa:interaction`, `pnpm.cmd qa:capture`, `pnpm.cmd qa:export-files`, and `pnpm.cmd qa:production-ocr-gate` pass against `RECEIPTFLOW_BASE_URL=https://receipt-flow-rho.vercel.app`.
- 2026-08-12 launch push: production cleanup route returns success when called with `Authorization: Bearer <CLEANUP_SECRET>`.
- 2026-08-12 launch push: Google OAuth live export remains blocked because Google OAuth client id/secret are not available in local or Vercel production env.
- 2026-08-12 launch push: OpenAI OCR sample verification remains blocked because no private receipt samples are present and production OpenAI model selection has not been sample-validated.
- 2026-08-12 launch push: Vercel cleanup cron is configured in `vercel.json`, but a real scheduled cron execution has not yet been observed in Vercel logs.
