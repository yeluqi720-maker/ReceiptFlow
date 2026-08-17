# ReceiptFlow SEO Content Plan

## 1. Launch Pages

Initial pages:
- `/receipt-to-spreadsheet`
- `/scan-receipts-to-google-sheets`
- `/receipt-to-csv`

Expanded high-intent pages:
- `/receipt-to-excel`
- `/scan-receipts-to-excel`
- `/receipt-ocr-online`
- `/receipt-scanner-for-taxes`
- `/receipt-scanner-for-small-business`

Do not launch all long-tail pages until core tool quality is acceptable.

Current implementation note:
- `/` is the current prototype route.
- Production acquisition pages should reuse the tool component and then either redirect `/` to `/receipt-to-spreadsheet` or keep `/` as a lightweight canonical entry page.

## 2. Shared Page Rules

Each page should:
- Put upload tool above the fold.
- Use one search-intent H1.
- Include an example output table.
- Include privacy/trust copy.
- Include FAQ.
- Link to the other launch pages.
- Be discoverable through `app/sitemap.ts` and allow non-API crawling through `app/robots.ts`.

Avoid:
- generic AI hype
- tax compliance guarantees
- claims about accounting integrations

## 3. `/receipt-to-spreadsheet`

Title:
- `Receipt to Spreadsheet | ReceiptFlow`

Meta:
- `Upload receipts, invoices, or screenshots and export a clean CSV, Excel file, or Google Sheet. No account required.`

H1:
- `Receipt to Spreadsheet`

Primary CTA:
- `Upload receipts`

Intent:
- Broad tool intent.

## 4. `/scan-receipts-to-google-sheets`

Title:
- `Scan Receipts to Google Sheets | ReceiptFlow`

Meta:
- `Turn receipts into reviewed rows and create a new Google Sheet after export. Upload first, no ReceiptFlow account required.`

H1:
- `Scan Receipts to Google Sheets`

Primary CTA:
- `Upload receipts`

Intent:
- Google Sheets export intent.

Visual direction:
- Adapt Demo 4.

## 5. `/receipt-to-csv`

Title:
- `Receipt to CSV Converter | ReceiptFlow`

Meta:
- `Convert receipt images, PDFs, and screenshots into a clean CSV file with merchant, date, total, tax, and category.`

H1:
- `Receipt to CSV Converter`

Primary CTA:
- `Upload receipts`

Intent:
- Fast CSV export.

## 6. Later Pages

Add after validation:
- `/receipt-organizer-for-bookkeepers`
- spreadsheet template or tutorial pages
- comparison pages for lightweight export-first alternatives

## 7. FAQ Seeds

- What file types can I upload?
- Do I need an account?
- Can I export to Google Sheets?
- Are my receipt files stored?
- What fields does ReceiptFlow extract?
- Can I edit the spreadsheet before exporting?

## 8. SEO And Growth Execution Guardrails For Codex

Use this section when asking Codex to execute SEO, keyword, content, Ads, or growth work for ReceiptFlow.

Core positioning:
- ReceiptFlow is a no-login receipt-to-spreadsheet web utility for the US market.
- The first-screen job is upload -> OCR -> editable rows -> CSV/XLSX/Google Sheets export.
- Do not reposition ReceiptFlow as a full accounting suite, reimbursement platform, tax filing product, cashback app, or receipt rewards app.
- Do not add login, saved history, Stripe checkout, employee approval, QuickBooks/Xero sync, or account settings during SEO/growth tasks.

Keyword priority:
- P0: `receipt to spreadsheet`, `receipt to excel`, `scan receipts to excel`, `receipt to csv`, `receipt to csv converter`, `scan receipts to google sheets`.
- P1: `receipt OCR online`, `free receipt OCR`, `receipt scanner for taxes`, `receipt scanner for small business`, `receipt scanner for business`.
- P2: `receipt spreadsheet template`, `receipt organizer for bookkeepers`, `receipt tracker for freelancers`.
- Exclude or negative-match: `cash back`, `rewards`, `gift cards`, `receipt hog`, `fetch`, `fake receipt`, `receipt printer`, `receipt template only`.

Page strategy:
- Keep the upload tool above the fold on every acquisition page.
- Use one exact search-intent H1 per page.
- Match each page to one primary intent; do not stuff every keyword into every page.
- Keep content practical: example output table, supported files, privacy copy, edit-before-export flow, FAQ, and internal links.
- Add pages gradually after core OCR/export quality is stable.

Research rules:
- Prefer real source evidence from Google Trends, Google Autocomplete, Google Ads Keyword Planner, Similarweb, Semrush, Ahrefs, competitor pages, SERPs, and pricing pages.
- If a paid tool blocks access or requires login, do not invent metrics. State the access limit and use public substitutes such as autocomplete, visible SERP structure, public Similarweb pages, competitor pricing, and manual Google Ads account checks.
- Separate observed data from inferred recommendations.

Growth rules:
- Start with high-intent SEO pages and small exact/phrase-match Google Ads tests.
- Do not run broad-match Ads until conversion data exists.
- Route each ad group to the exact matching landing page.
- Track only funnel events and operational metadata; do not send receipt contents, merchant names, totals, source filenames, or raw OCR text to analytics.
