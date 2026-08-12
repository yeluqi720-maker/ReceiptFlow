# ReceiptFlow Launch Checklist

Audit date: 2026-08-12

## Product

- [x] PRD reviewed.
- [x] V1 scope unchanged: no login, email-gated export, no saved history.
- [x] Primary page has upload above the fold.
- [x] Privacy copy appears near upload/export.

## Engineering

- [x] `pnpm install` passes.
- [x] `pnpm build` passes.
- [x] API routes implemented.
- [x] OCR provider abstraction implemented.
- [x] File validation implemented.
- [x] CSV export works in local route verification.
- [x] XLSX export works in local route verification.
- [ ] Google Sheets export works with live Google OAuth credentials.
- [x] Supabase lead insert works with live Supabase credentials from prior local verification.
- [x] `export_sessions` implemented for Google OAuth flow.
- [x] Supabase-backed rate limiting implemented and verified with live Supabase env from prior local verification.
- [x] Temporary cleanup route works with live Supabase and `CLEANUP_SECRET`.
- [x] Public OCR is blocked when required production env is incomplete.

## QA

- [x] Desktop visual QA passed after latest changes.
- [x] Mobile QA passed.
- [ ] Upload validation tested against real receipt files.
- [ ] OCR sample set tested.
- [x] Email gate tested in browser automation.
- [x] CSV/XLSX files generated and parsed successfully by local QA.
- [x] Google Sheets fallback tested in browser automation.
- [x] No console errors on main flow.

## Analytics

- [ ] Landing view tracked.
- [ ] Upload started tracked.
- [ ] OCR completed/failed tracked.
- [ ] Email submitted tracked.
- [ ] Export completed/failed tracked.
- [x] Analytics helper excludes receipt content from typed payloads.

## Privacy And Security

- [x] `.env.local` not committed.
- [ ] Secrets configured in Vercel.
- [x] OpenAI key server-only.
- [x] Supabase service role server-only.
- [x] Google client secret server-only.
- [x] Google access tokens are not exposed to the browser.
- [x] Uploaded-file helper uses private Supabase Storage paths by default.
- [x] Export sessions expire within 30 minutes.
- [x] Public OCR fails closed when Supabase/rate-limit/cleanup/OpenAI production config is incomplete.
- [x] Retention cleanup verified in a configured Supabase project and via production cleanup route.
- [x] Privacy copy reviewed against current no-history/no-login behavior.

## SEO

- [x] `/receipt-to-spreadsheet` metadata complete.
- [x] `/scan-receipts-to-google-sheets` metadata complete.
- [x] `/receipt-to-csv` metadata complete.
- [x] FAQ content added.
- [x] Internal links added.
- [x] Sitemap/robots implemented.

## Known Limitations

- Supabase project `ReceiptFlow` is configured and live local verification passes.
- npm registry has been set to `https://registry.npmmirror.com` locally.
- Playwright is installed and browser QA passes locally with Chromium revision `1234`.
- Current Supabase access uses server-only REST helpers with live Supabase credentials in local `.env.local`.
- Google OAuth console setup and live credentials are not available in the workspace, so Google Sheets export is implemented but not live-verified.
- OpenAI OCR is implemented behind `OCR_PROVIDER=openai`, and a local `OPENAI_API_KEY` may be present, but live receipt accuracy is not verified because `OPENAI_RECEIPT_MODEL` and 30 private receipt samples are missing.
- Temporary storage helpers and cleanup route are implemented and live-verified locally; `vercel.json` now contains a cleanup cron schedule, but the cron has not been deployed and verified in Vercel production.
- Rate limiting is implemented against the `rate_limits` table and verified against live Supabase locally. Local development can fail-open when Supabase env is missing or temporarily unreachable, but public production OCR fails closed until production config is complete.
- Sitemap and robots are implemented for the current launch routes.
- 2026-08-12 audit: `pnpm.cmd qa:google-oauth-config` is blocked by missing `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `EXPORT_SESSION_SECRET`.
- 2026-08-12 audit: `pnpm.cmd qa:production-readiness` is blocked by missing `CRON_SECRET`, Google OAuth env, `EXPORT_SESSION_SECRET`, `OCR_PROVIDER` not set to `openai`, and placeholder `OPENAI_RECEIPT_MODEL`.
- 2026-08-12 audit: Vercel CLI is installed and authenticated, but this codebase is not linked to a Vercel project and no ReceiptFlow project appears in the accessible project list.
- 2026-08-12 audit: `pnpm.cmd qa:supabase-live` failed with `fetch failed`; current live Supabase/rate-limit/cleanup verification could not be reconfirmed this round.
- 2026-08-12 audit: production-mode local export QA returns safe `export_rate_limit_unavailable` when Supabase-backed export rate limiting is unavailable, so production smoke/export-file QA is not passing in the current environment.
- 2026-08-12 launch push: Vercel project `receipt-flow` is linked and production deploy is ready at `https://receipt-flow-rho.vercel.app`.
- 2026-08-12 launch push: Vercel project settings were corrected to the Next.js framework with automatic output directory detection.
- 2026-08-12 launch push: production smoke, interaction, capture, CSV/XLSX export-file QA, and production OCR gate checks pass against `https://receipt-flow-rho.vercel.app`.
- 2026-08-12 launch push: production cleanup route was manually invoked with `CLEANUP_SECRET` and returned success, deleting expired sessions and old temporary files.
- 2026-08-12 launch push: Vercel production env contains app/Supabase/cleanup/OAuth-state variables, but still lacks live `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY`, and a validated non-placeholder `OPENAI_RECEIPT_MODEL`.
- 2026-08-12 launch push: `vercel.json` deploys the cleanup cron path, but a real scheduled Vercel Cron trigger/log has not been observed yet.

## Launch Decision

- [x] Known limitations documented.
- [x] Cost limits enabled and verified in production for currently enabled export paths.
- [ ] Founder validation plan ready.
- [x] Production smoke test completed.

Current decision: not ready for public launch.
