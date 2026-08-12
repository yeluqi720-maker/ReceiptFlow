# ReceiptFlow Implementation Tasks

For Codex-ready atomic tasks and complete copy-ready prompts, use `CODEX_TASK_PROMPTS.md`.

## Phase 0: Current Baseline

Status: complete.

Completed:
- Next.js app created.
- Tax Desk first-screen UI implemented.
- Upload/demo table interactions implemented locally.
- Email export modal implemented locally.
- Build passes.
- Visual QA passed against Demo 2.

Key files:
- `app/page.tsx`
- `app/globals.css`
- `design-qa.md`

## Phase 1: Componentize Current Prototype

Goal:
- Split the single page into maintainable components without changing visual output.

Tasks:
- Create `components/receipt-flow/UploadPanel.tsx`.
- Create `components/receipt-flow/ReceiptReviewTable.tsx`.
- Create `components/receipt-flow/ReceiptPreview.tsx`.
- Create `components/receipt-flow/ExportBar.tsx`.
- Create `components/receipt-flow/EmailGateModal.tsx`.
- Create `components/receipt-flow/TrustStrip.tsx`.
- Move shared types to `types/receipt.ts`.
- Preserve the current first-screen visual style.

Acceptance:
- `pnpm build` passes.
- Page visually matches current implementation screenshot.
- Upload, sample data, row editing, format switching, and email modal still work.

Do not:
- Add OCR yet.
- Add database yet.
- Redesign the page.

## Phase 2: File Validation And Upload State

Goal:
- Replace demo-only file handling with real file validation and per-file state.

Tasks:
- Add `lib/validation/files.ts`.
- Validate extension, MIME type, file size, and batch count.
- Show per-file statuses: `queued`, `validating`, `ready`, `rejected`.
- Reject unsupported files before OCR.
- Keep local sample flow for demos.

Acceptance:
- Unsupported file shows clear error.
- More than 10 files shows clear error.
- Files larger than 10 MB show clear error.
- Valid files appear as queued review rows.

Do not:
- Upload files to storage yet unless needed by OCR route.

## Phase 3: OCR Provider Mock

Goal:
- Add OCR architecture without paying API cost during UI development.

Tasks:
- Create `lib/ocr/types.ts`.
- Create `lib/ocr/provider.ts`.
- Create `lib/ocr/mock-provider.ts`.
- Create `app/api/ocr/extract/route.ts`.
- Connect client upload flow to mock OCR route.
- Show `processing`, `ready`, `needs_review`, and `failed` states.

Acceptance:
- Uploading files calls `/api/ocr/extract`.
- Mock result populates table.
- At least one mock result can return `needs_review`.
- Failed rows do not block export UI.

Do not:
- Add OpenAI API until mock flow is stable.

## Phase 4: OpenAI OCR Integration

Goal:
- Replace mock extraction with real OpenAI vision extraction behind provider abstraction.

Tasks:
- Create `lib/ocr/openai-provider.ts`.
- Add structured output schema.
- Add prompt template from `OCR_SPEC.md`.
- Add image compression before OCR.
- Add server-side error handling.
- Track processing duration and provider.
- Keep mock provider selectable for local development.

Acceptance:
- Real image receipt can extract merchant/date/total/tax/category.
- Missing fields remain blank.
- Low-confidence fields show warnings.
- API key never reaches client bundle.

Do not:
- Store receipt contents permanently.

## Phase 5: Review Table Completion

Goal:
- Make table behavior match PRD.

Tasks:
- Add source filename column.
- Add currency and notes fields.
- Add row delete action.
- Add batch category edit.
- Add source receipt preview selection.
- Highlight missing total/date.
- Clear warning after valid manual edit.

Acceptance:
- User can edit every visible field.
- User can delete rows.
- User can batch-edit category.
- User can export with optional blanks.
- Missing total/date are visually flagged.

## Phase 6: CSV And XLSX Export

Goal:
- Generate real downloadable files after email gate.

Tasks:
- Create `lib/export/csv.ts`.
- Create `lib/export/xlsx.ts`.
- Create `app/api/export/csv/route.ts`.
- Create `app/api/export/xlsx/route.ts`.
- Add stable export column order.
- Add file naming rule.

Acceptance:
- CSV downloads and opens in Excel/Google Sheets.
- XLSX downloads with one `Receipts` sheet.
- Export blocked until valid email is submitted.
- Empty optional fields export as blank cells.

## Phase 7: Email Gate And Supabase Leads

Goal:
- Store email/export intent without creating accounts.

Tasks:
- Create Supabase client helpers.
- Create `app/api/leads/route.ts`.
- Insert lead on email submission.
- Store export format, receipt count, timestamp, UTM, referrer.
- Add duplicate-email behavior.

Acceptance:
- Valid email creates lead record.
- Invalid email is rejected.
- No password/user account exists.
- Export can continue after lead insert.

## Phase 8: Google Sheets Export

Goal:
- Create a new Google Sheet from reviewed rows.

Tasks:
- Create `export_sessions` table from `DATA_MODEL.md`.
- Create `app/api/export/session/route.ts`.
- Store reviewed rows in a short-lived export session before OAuth.
- Add Google OAuth routes.
- Use signed OAuth `state` linked to `exportSessionId`.
- Request the minimum Google Sheets scope needed; add Drive scope only if implementation testing proves it is required.
- Create spreadsheet named from date/session.
- Write reviewed rows to sheet.
- Show fallback if Google flow fails.

Acceptance:
- User can create a new Google Sheet.
- OAuth only starts after email gate.
- Reviewed rows are not passed through URL query strings.
- Google access tokens are never exposed to browser code.
- CSV/XLSX fallback remains available.
- No ReceiptFlow account is created.

## Phase 9: Temporary Storage And Cleanup

Goal:
- Support real file processing without saved history.

Tasks:
- Use Supabase Storage by default.
- Add temporary file upload helper.
- Add cleanup route or scheduled cleanup job.
- Store `deleted_at` on `ocr_jobs`.
- Expire `export_sessions` within 30 minutes and delete them within 24 hours.
- Avoid logging receipt content.

Acceptance:
- Temporary files are deleted within configured retention window.
- User-facing trust copy is accurate.
- No history page exists.

## Phase 10: SEO Pages

Goal:
- Add first three SEO pages from PRD.

Routes:
- `/receipt-to-spreadsheet`
- `/scan-receipts-to-google-sheets`
- `/receipt-to-csv`

Tasks:
- Extract reusable tool component.
- Add page-specific H1/meta/FAQ.
- Keep upload tool above the fold.
- Add internal links.

Acceptance:
- Each route builds.
- Each route has unique metadata.
- Each route preserves no-login upload path.

## Phase 11: Analytics And Limits

Goal:
- Track funnel and control cost before launch.

Tasks:
- Add analytics provider.
- Add event helpers.
- Add `rate_limits` table from `DATA_MODEL.md`.
- Add IP/email rate-limit checks backed by Supabase before public launch.
- Track OCR usage and export success/failure.

Acceptance:
- Core funnel events fire.
- Receipt contents are not sent to analytics.
- Users cannot trigger unlimited OCR anonymously.

## Phase 12: Launch QA

Goal:
- Confirm MVP readiness.

Tasks:
- Run `pnpm build`.
- Run interaction tests.
- Test upload validation.
- Test OCR with sample receipts.
- Test CSV/XLSX.
- Test Google Sheets.
- Test mobile breakpoint.
- Review privacy copy.

Acceptance:
- `LAUNCH_CHECKLIST.md` is fully checked or known exceptions are documented.
