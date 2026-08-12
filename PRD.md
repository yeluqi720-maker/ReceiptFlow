# ReceiptFlow PRD

## 1. Document Purpose

This PRD defines the V1 product scope for ReceiptFlow and is written for Codex-assisted product development. It should be used to generate implementation tasks, UI prompts, API contracts, acceptance tests, and launch-page content.

Document status: revised product-director version.

Primary decision: build a no-login, email-gated receipt-to-spreadsheet tool for the US market.

## 2. Executive Summary

ReceiptFlow is a lightweight web tool that turns receipts, invoices, and purchase screenshots into clean, editable spreadsheets.

Core promise:

> Receipts in. Clean spreadsheet out.

The V1 product should not compete head-on with Expensify, QuickBooks, Zoho Expense, Dext, or other full expense-management systems. Its wedge is a faster workflow for users who already know they want a spreadsheet, not another accounting product.

V1 must prove three things:
- Users will upload real receipt files into a no-login web tool.
- Users will leave an email to export a cleaned spreadsheet.
- OCR quality is good enough that review/editing feels faster than manual data entry.

## 3. Product Strategy

### 3.1 Positioning

ReceiptFlow is an export-first receipt OCR tool for small US operators.

Position against alternatives:
- Not a full accounting suite.
- Not an employee reimbursement platform.
- Not a tax filing product.
- Not a mobile-first receipt vault.
- It is a fast web utility for turning messy receipt files into a usable table.

### 3.2 Strategic Wedge

The first wedge is search-intent utility:

Users search for "receipt to spreadsheet", "receipt to CSV", or "scan receipts to Google Sheets" when they have an immediate job to finish. The product should satisfy that intent in the first screen with an upload workflow, not a marketing page.

### 3.3 V1 Product Bet

If a user has 5 to 50 receipts, ReceiptFlow should feel faster than:
- Manually typing rows into a spreadsheet.
- Creating an Expensify or QuickBooks account.
- Installing a mobile app.
- Asking a bookkeeper to clean the data manually.

## 4. Target Market And Users

Primary launch market:
- United States.

Primary language and format:
- English receipts first.
- USD first.
- US date and sales-tax conventions first.

Primary user segments:

| Segment | Job To Be Done | Why They Need ReceiptFlow |
| --- | --- | --- |
| Freelancer | Prepare tax or expense records | Wants a fast spreadsheet without bookkeeping setup |
| Small business owner | Organize monthly expenses | Has mixed paper receipts, PDFs, and screenshots |
| Bookkeeper | Clean up client receipt piles | Needs a fast exportable table for client cleanup |
| Contractor or consultant | Track reimbursable purchases | Needs quick category/date/total extraction |

Primary V1 segment:
- Small business owners and freelancers.

Secondary V1 segment:
- Bookkeepers.

Product-director note:
- Bookkeepers are valuable but can pull the product toward client folders, saved history, and account features. In V1, support bookkeeper intent through batch upload and spreadsheet export, but do not build full bookkeeper workspaces yet.

## 5. User Problems

### 5.1 Core Problem

Users have receipts in messy formats and need a clean spreadsheet quickly.

Current workaround:
- Manually type receipt data into Excel or Google Sheets.
- Forward receipts to a bookkeeper.
- Use heavyweight accounting tools that require setup.
- Use mobile apps that create another place where data gets trapped.

### 5.2 Pain Points

- Manual entry is slow and error-prone.
- Full accounting systems are too much for a one-time cleanup task.
- Receipt photos and PDFs are inconsistent.
- Users need exportable data, not another dashboard.
- Tax-season urgency increases willingness to try a simple tool.

### 5.3 V1 User Motivation

The user is likely in task-completion mode. They want the tool to work immediately. Every extra step before upload reduces conversion.

Implication:
- The upload component must be visible in the first viewport.
- No login wall before OCR.
- Email capture happens only after the user sees extracted value.

## 6. Goals And Non-Goals

### 6.1 V1 Goals

- Launch a no-login upload-to-spreadsheet web tool.
- Support receipt image, screenshot, invoice PDF, and basic batch upload.
- Extract structured receipt fields with AI/OCR.
- Let users review and edit the extracted table.
- Require email before export.
- Export to CSV, XLSX, and Google Sheets.
- Avoid saving user history.
- Track core funnel metrics.
- Keep technical implementation simple enough for v0 plus Codex.

### 6.2 V1 Non-Goals

- User accounts.
- Saved receipt history.
- Team workspaces.
- Client folders.
- Stripe subscription checkout.
- Native mobile app.
- Bank sync or reconciliation.
- Employee approval workflows.
- QuickBooks, Xero, or Zoho integrations.
- Tax filing.
- Manual human review.

### 6.3 V1.1 Candidates

These should be considered only after V1 validation:
- Stripe payments.
- Larger batch limits.
- Saved export sessions via magic link.
- Bookkeeper client folders.
- Google Sheets sync templates.
- QuickBooks/Xero export formats.
- Advanced category rules.

## 7. Success Metrics

### 7.1 7-Day Validation Targets

- 100 targeted visitors.
- 50 receipt uploads.
- 20 email captures.
- 10 successful exports.
- 3 users explicitly asking for larger batches, paid plans, Google Sheets workflow, or bookkeeper features.

### 7.2 Product Funnel Metrics

Track:
- Landing page visits.
- Upload starts.
- Upload completions.
- OCR completions.
- OCR failures.
- Review-table edits.
- Email submissions.
- CSV exports.
- XLSX exports.
- Google Sheets exports.
- Export failures.

Recommended health targets:
- Upload start rate from tool page: 20% or higher.
- Upload-to-OCR completion rate: 80% or higher.
- OCR completion-to-email rate: 35% or higher.
- Email-to-export success rate: 90% or higher.

### 7.3 Quality Metrics

Track correction rate by field:
- Merchant.
- Date.
- Total.
- Tax.
- Category.
- Currency.

Interpretation:
- Total and date must be highly reliable.
- Category can be lower confidence as long as it is easy to edit.
- Notes can be optional and should not block export.

## 8. End-To-End User Flow

### 8.1 Primary Flow

1. User lands on `/receipt-to-spreadsheet`.
2. User immediately sees the upload area.
3. User uploads one or more files.
4. System validates file type, file size, and batch limit.
5. System processes each receipt.
6. User sees an editable review table.
7. User corrects fields if needed.
8. User selects export format.
9. System prompts for email before export.
10. User submits email.
11. System generates export.
12. User downloads file or completes Google Sheets export.
13. System deletes temporary receipt files according to retention policy.

### 8.2 Failure Flow

If OCR fails:
- Keep the row visible.
- Mark status as `Needs review`.
- Allow manual editing.
- Allow retry.
- Do not block other rows from export.

If a file is unsupported:
- Reject it before OCR.
- Show the accepted formats.

If Google Sheets export fails:
- Show a retry action.
- Offer CSV/XLSX fallback.

If the email is invalid:
- Keep the user on the export modal.
- Explain the validation issue in plain language.

## 9. Functional Requirements

### 9.1 Landing And Tool Page

Primary page:
- `/receipt-to-spreadsheet`

First viewport requirements:
- Clear headline.
- Upload component.
- Trust/privacy note.
- Supported formats.
- Short explanation of output fields.

Do not place the upload tool below long marketing content.

Recommended H1:
- `Receipt to Spreadsheet`

Recommended supporting copy:
- `Upload receipts, invoices, or screenshots and export a clean CSV, Excel file, or Google Sheet.`

### 9.2 Upload

Supported V1 formats:
- JPG.
- PNG.
- WEBP.
- PDF.

Optional if easy:
- HEIC.

Limits:
- Maximum 10 files per batch.
- Maximum 10 MB per file.
- Maximum 20 receipt pages per email per month during validation.
- Multi-page PDFs count each page as one receipt candidate.

Upload component must support:
- Drag and drop.
- File picker.
- Per-file status.
- Remove file before processing.
- Clear error messages.

### 9.3 OCR Extraction

Required output fields:
- Merchant.
- Date.
- Total.
- Tax.
- Currency.
- Category.
- Notes.
- Source filename.
- Status.

Recommended hidden/internal fields:
- Confidence score by field.
- Raw extracted text or structured extraction result for debugging.
- Provider name.
- Processing duration.
- Error message.

Field rules:
- Date format: `YYYY-MM-DD`.
- Currency default: `USD` when no currency is detected and the receipt appears US-based.
- Amount format: decimal number with two digits when possible.
- Missing fields remain blank.
- Low-confidence fields are flagged for review.
- The system should not invent values when the receipt is unreadable.

Default V1 categories:
- Meals.
- Travel.
- Office Supplies.
- Software.
- Fuel.
- Utilities.
- Rent.
- Professional Services.
- Advertising.
- Other.

### 9.4 Review Table

The review table must support:
- Inline editing.
- Row deletion.
- Batch category edit.
- Source receipt preview.
- Retry OCR for failed rows.
- Status filter.

Statuses:
- `Processing`.
- `Ready`.
- `Needs review`.
- `Failed`.

Table columns:
- File.
- Merchant.
- Date.
- Category.
- Total.
- Tax.
- Currency.
- Notes.
- Status.

UX requirements:
- The user should be able to export even if some optional fields are blank.
- Rows with missing total or date should be highlighted.
- Editing a highlighted field should clear the warning if valid.

### 9.5 Email Capture

Email capture happens after review and before export.

Requirements:
- User can upload and review without email.
- User cannot export without email.
- Email field validates format.
- Capture export intent.

Store:
- Email.
- Export format.
- Receipt count.
- Timestamp.
- UTM parameters.
- Referrer.

Do not store:
- User password.
- Account profile.
- Long-term receipt image history.

### 9.6 Export

V1 export formats:
- CSV.
- XLSX.
- Google Sheets.

CSV:
- UTF-8.
- Header row.
- Stable column order.

XLSX:
- Header row.
- Date formatting.
- Currency/number formatting.
- One worksheet named `Receipts`.

Google Sheets:
- Create a new Google Sheet in the user's Google Drive after Google OAuth.
- Use reviewed table data only.
- If OAuth or API export fails, offer CSV/XLSX fallback.

Export column order:
1. Date.
2. Merchant.
3. Category.
4. Total.
5. Tax.
6. Currency.
7. Notes.
8. Source filename.

## 10. OCR And AI Strategy

### 10.1 Recommendation

Use OpenAI vision-based structured extraction for V1.

Reason:
- ReceiptFlow needs semantic extraction, not just raw OCR text.
- V1 needs to ship quickly and demonstrate high perceived accuracy.
- OpenAI vision can extract normalized JSON directly from messy receipt images.
- A provider abstraction keeps the system open to cheaper or specialized OCR providers later.

### 10.2 Provider Abstraction

Implement OCR through an interface:

```ts
type ReceiptExtractionProvider = {
  extractReceipt(input: ReceiptFile): Promise<ReceiptExtractionResult>
}
```

The app should not hard-code OpenAI-specific logic into UI components.

### 10.3 Structured Result Schema

```ts
type ReceiptExtractionResult = {
  merchant: string | null
  date: string | null
  total: number | null
  tax: number | null
  currency: string | null
  category: string | null
  notes: string | null
  confidence: {
    merchant?: number
    date?: number
    total?: number
    tax?: number
    currency?: number
    category?: number
  }
  warnings: string[]
}
```

### 10.4 Cost Controls

Required:
- Compress large images before OCR.
- Convert PDF pages to images only within allowed limits.
- Enforce batch and file-size limits before processing.
- Track provider, token/page usage, and estimated cost per job.
- Rate-limit by IP and email.
- Do not process unlimited anonymous traffic.

Recommended:
- Use lower-cost vision model first if quality is acceptable.
- Keep a test set of 30 to 50 representative receipts.
- Measure field-level accuracy before launch.

### 10.5 Fallback Plan

V1:
- Retry OpenAI extraction on transient failure.
- Allow manual editing if extraction is incomplete.

V1.1:
- Add Google Document AI OCR as a raw-text fallback if needed.
- Consider Azure Document Intelligence receipt model if field-level accuracy is materially better in testing.

## 11. Technical Stack

Recommended for v0 plus Codex:

- Framework: Next.js App Router.
- Language: TypeScript.
- UI: React and Tailwind CSS.
- Component library: no shadcn dependency in the current implementation; evaluate shadcn only when reusable primitives materially speed development.
- Deployment: Vercel.
- OCR: OpenAI API through a server-side route.
- Spreadsheet export: SheetJS.
- Google Sheets export: Google Sheets API with OAuth.
- Database: Supabase Postgres.
- Temporary storage: Supabase Storage by default; Vercel Blob only if Supabase Storage creates deployment friction.
- Analytics: PostHog or Vercel Analytics.
- Email capture: Supabase table.

### 11.1 Data Model

`leads`
- `id`
- `email`
- `export_format`
- `receipt_count`
- `utm_source`
- `utm_medium`
- `utm_campaign`
- `referrer`
- `created_at`

`ocr_jobs`
- `id`
- `session_id`
- `source_filename`
- `status`
- `provider`
- `estimated_cost`
- `duration_ms`
- `error_message`
- `created_at`
- `deleted_at`

`export_events`
- `id`
- `email`
- `format`
- `receipt_count`
- `success`
- `error_message`
- `created_at`

No V1 `users` table is required.

## 12. Privacy, Security, And Data Retention

### 12.1 Privacy Principles

- No account required.
- No saved user history.
- Receipt files are temporary.
- Email is stored only for lead capture, product follow-up, and validation.
- Receipt files should not be used for model training.

### 12.2 Retention Policy

Recommended V1 retention:
- Temporary receipt files: delete within 24 hours.
- Extracted table data: keep only in the active session unless needed for export.
- Lead and export metadata: retained for business analytics.

If technically practical:
- Delete uploaded files immediately after OCR and export generation.
- Keep only anonymized operational metadata.

### 12.3 Required Trust Copy

Use short trust copy near upload and export:
- `No account required.`
- `Your files are used only to create your spreadsheet.`
- `Receipt files are automatically deleted after processing.`

## 13. SEO And Page Strategy

### 13.1 Primary Tool Page

Path:
- `/receipt-to-spreadsheet`

Search intent:
- User wants to convert receipts into a spreadsheet immediately.

Page requirement:
- Tool first, content second.

### 13.2 Initial SEO Pages

Launch with three pages first:
- `/receipt-to-spreadsheet`
- `/scan-receipts-to-google-sheets`
- `/receipt-to-csv`

Add after validation:
- `/receipt-scanner-for-small-business`
- `/receipt-scanner-for-taxes`
- `/receipt-ocr-online`
- `/receipt-organizer-for-bookkeepers`

Reason:
- Launching too many pages before the core tool works creates low-quality SEO surface area.
- The first three pages map directly to export intent.

### 13.3 Page Template

Each SEO page should include:
- Search-intent H1.
- Upload component or direct CTA.
- One short use-case explanation.
- Example output table.
- FAQ.
- Internal links.

Avoid:
- Generic AI marketing copy.
- Long pages that hide the upload tool.
- Claims about tax compliance.

## 14. Monetization And Validation

### 14.1 V1 Monetization Approach

Do not build Stripe in V1 unless validation already proves paid intent.

V1 should use:
- Free email-gated export.
- Monthly soft limit of 20 receipts per email.
- Paid-intent CTA when user hits limit or uploads larger batches.

Paid-intent CTA:
- `Need more than 20 receipts per month? Join the early access list.`

### 14.2 Future Pricing Hypothesis

Suggested future plans:
- Free: 20 receipts/month.
- Starter: $9/month for 200 receipts.
- Pro: $19/month for 1,000 receipts and batch export.
- Bookkeeper: $49/month for client folders and larger batches.

Product-director note:
- These prices are hypotheses. Do not overbuild pricing infrastructure before evidence.

## 15. Risks And Mitigations

| Risk | Severity | Mitigation |
| --- | --- | --- |
| OCR accuracy is not good enough | High | Field-level confidence, editable table, receipt test set |
| Free usage creates high AI cost | High | Batch limits, compression, rate limits, email gate |
| Users distrust uploading financial documents | High | Clear privacy copy, temporary deletion policy, no login |
| Google Sheets OAuth adds complexity | Medium | Provide CSV/XLSX fallback |
| Product drifts into accounting suite | Medium | Keep V1 export-first and no-login |
| SEO pages launch before product quality | Medium | Launch only 3 high-intent pages first |

## 16. MVP Acceptance Criteria

### 16.1 Upload

- User can upload JPG, PNG, WEBP, and PDF files.
- User can upload up to 10 files in one batch.
- Unsupported files are rejected before OCR.
- Oversized files show a clear error.

### 16.2 OCR

- System returns structured fields for each valid receipt.
- Missing fields do not crash the workflow.
- Failed rows remain editable.
- Low-confidence or missing total/date fields are highlighted.

### 16.3 Review

- User can edit every visible field.
- User can delete rows.
- User can batch-edit category.
- User can preview the source file.

### 16.4 Email Gate

- User can review data before entering email.
- User must enter a valid email before export.
- Lead record is stored after email submission.

### 16.5 Export

- User can export CSV.
- User can export XLSX.
- User can export to a new Google Sheet.
- If Google Sheets export fails, user can still export CSV/XLSX.

### 16.6 Privacy

- No account creation exists.
- No history page exists.
- Temporary files are deleted according to retention policy.
- Trust copy appears near upload.

### 16.7 Analytics

- Landing visit is tracked.
- Upload start is tracked.
- OCR success/failure is tracked.
- Email capture is tracked.
- Export success/failure is tracked.

## 17. Codex Implementation Plan

Recommended build order:

1. Create Next.js app structure and design system.
2. Build first-screen upload UI with v0-style component structure.
3. Implement file validation and temporary upload handling.
4. Implement OCR provider abstraction.
5. Implement OpenAI receipt extraction route.
6. Build editable review table.
7. Implement CSV and XLSX export.
8. Implement email gate and lead storage.
9. Implement short-lived export sessions, Google OAuth, and Google Sheets export.
10. Add analytics events.
11. Add privacy copy and retention cleanup.
12. Build first three SEO pages.
13. Test with representative receipt samples.

## 18. Product Decisions Locked For V1

- No login.
- US market first.
- English and USD first.
- Email required before export.
- No saved history.
- CSV, XLSX, and Google Sheets are V1 export formats.
- v0 and Codex are the primary build workflow.
- OpenAI vision extraction is the recommended V1 OCR path.
- Demo 2 / Tax Desk is the current V1 visual baseline.
- Google Sheets export must use a server-side short-lived export session; do not pass reviewed rows through URL query strings.

## 19. Remaining Open Questions

These do not block V1 development, but should be decided before public launch:

- Temporary file deletion: immediate after export, 1 hour, or 24 hours?
- Google OAuth consent copy and privacy-policy wording.
- Whether to show future pricing publicly or only collect paid-intent leads.
